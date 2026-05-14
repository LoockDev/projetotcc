import React, { createContext, useContext, useState, useEffect } from 'react';

interface VehicleData {
  temperature: number;
  speed: number;
  voltage: number;
  rpm: number;
}

interface Event {
  id: string;
  type: 'brake' | 'acceleration' | 'turn';
  timestamp: Date;
  severity: 'low' | 'medium' | 'high';
}

interface Route {
  id: string;
  date: Date;
  distance: number;
  events: Event[];
  synced: boolean;
}

interface TelemetryHistory {
  timestamp: Date;
  temperature: number;
  speed: number;
  voltage: number;
  rpm: number;
}

interface NikoContextType {
  // Bluetooth
  isConnected: boolean;
  isScanning: boolean;
  availableDevices: string[];
  rssi: number;
  connectToDevice: (deviceName: string) => Promise<void>;
  disconnect: () => void;
  scanDevices: () => Promise<void>;
  bluetoothDevice: BluetoothDevice | null;
  supportsWebBluetooth: boolean;
  
  // Data Reading
  isReading: boolean;
  vehicleData: VehicleData;
  startReading: () => void;
  stopReading: () => void;
  lastUpdate: Date | null;
  telemetryHistory: TelemetryHistory[];
  
  // Events and Routes
  recentEvents: Event[];
  routes: Route[];
  currentRoute: Route | null;
  startRoute: () => void;
  stopRoute: () => void;
  
  // Sync
  pendingPackets: number;
  syncProgress: number;
  isSyncing: boolean;
  syncData: () => void;
}

const NikoContext = createContext<NikoContextType | undefined>(undefined);

export function NikoProvider({ children }: { children: React.ReactNode }) {
  const [isConnected, setIsConnected] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [availableDevices, setAvailableDevices] = useState<string[]>([]);
  const [bluetoothDevice, setBluetoothDevice] = useState<BluetoothDevice | null>(null);
  const [supportsWebBluetooth] = useState(() => 'bluetooth' in navigator);
  const [rssi, setRssi] = useState(-65);
  const [isReading, setIsReading] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [vehicleData, setVehicleData] = useState<VehicleData>({
    temperature: 22,
    speed: 0,
    voltage: 12.4,
    rpm: 0,
  });
  const [telemetryHistory, setTelemetryHistory] = useState<TelemetryHistory[]>([]);
  const [recentEvents, setRecentEvents] = useState<Event[]>([]);
  const [routes, setRoutes] = useState<Route[]>([
    {
      id: '1',
      date: new Date('2026-04-08T14:30:00'),
      distance: 45.2,
      events: [
        { id: 'e1', type: 'brake', timestamp: new Date('2026-04-08T14:35:00'), severity: 'high' },
        { id: 'e2', type: 'turn', timestamp: new Date('2026-04-08T14:42:00'), severity: 'medium' },
        { id: 'e3', type: 'acceleration', timestamp: new Date('2026-04-08T14:58:00'), severity: 'low' },
      ],
      synced: true,
    },
    {
      id: '2',
      date: new Date('2026-04-07T09:15:00'),
      distance: 23.8,
      events: [
        { id: 'e4', type: 'brake', timestamp: new Date('2026-04-07T09:20:00'), severity: 'medium' },
        { id: 'e5', type: 'turn', timestamp: new Date('2026-04-07T09:28:00'), severity: 'high' },
      ],
      synced: true,
    },
    {
      id: '3',
      date: new Date('2026-04-06T16:45:00'),
      distance: 67.3,
      events: [
        { id: 'e6', type: 'acceleration', timestamp: new Date('2026-04-06T16:50:00'), severity: 'high' },
        { id: 'e7', type: 'brake', timestamp: new Date('2026-04-06T17:05:00'), severity: 'low' },
        { id: 'e8', type: 'turn', timestamp: new Date('2026-04-06T17:15:00'), severity: 'medium' },
        { id: 'e9', type: 'brake', timestamp: new Date('2026-04-06T17:30:00'), severity: 'high' },
      ],
      synced: false,
    },
  ]);
  const [currentRoute, setCurrentRoute] = useState<Route | null>(null);
  const [pendingPackets, setPendingPackets] = useState(156);
  const [syncProgress, setSyncProgress] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);

  const scanDevices = async () => {
    setIsScanning(true);
    setAvailableDevices([]);
    
    try {
      // Always show simulated devices since Web Bluetooth scanning requires user gesture
      // and may be blocked by permissions policy in some environments
      setAvailableDevices(['MVI-ESP32', 'MVI-ESP32-02', 'MVI-ESP32-DEV']);
    } finally {
      setTimeout(() => {
        setIsScanning(false);
      }, 1000);
    }
  };

  const connectToDevice = async (deviceName: string) => {
    // Try Web Bluetooth API first, but gracefully fall back to simulation
    let bluetoothAvailable = false;
    
    if (supportsWebBluetooth) {
      try {
        // Test if we actually have permission to use Bluetooth
        await navigator.bluetooth.requestDevice({
          filters: [
            { namePrefix: 'MVI' },
            { namePrefix: 'ESP32' }
          ],
          optionalServices: [
            '6e400001-b5a3-f393-e0a9-e50e24dcca9e', // Nordic UART Service
            'battery_service'
          ]
        }).then(async (device) => {
          setBluetoothDevice(device);
          bluetoothAvailable = true;

          // Connect to GATT server
          const server = await device.gatt?.connect();
          
          if (server) {
            setIsConnected(true);
            setRssi(-65 + Math.floor(Math.random() * 20));

            // Listen for disconnect
            device.addEventListener('gattserverdisconnected', () => {
              setIsConnected(false);
              setIsReading(false);
              setBluetoothDevice(null);
            });
          }
        });
      } catch (error: any) {
        // Handle all Bluetooth errors including SecurityError, NotFoundError, etc.
        console.log('Web Bluetooth not available, using simulation mode:', error.message);
        bluetoothAvailable = false;
      }
    }

    // Fallback to simulation mode
    if (!bluetoothAvailable) {
      setTimeout(() => {
        setIsConnected(true);
        setRssi(-65 + Math.floor(Math.random() * 20));
      }, 1500);
    }
  };

  const disconnect = () => {
    if (bluetoothDevice?.gatt?.connected) {
      bluetoothDevice.gatt.disconnect();
    }
    setBluetoothDevice(null);
    setIsConnected(false);
    setIsReading(false);
    setCurrentRoute(null);
  };

  const startReading = () => {
    setIsReading(true);
  };

  const stopReading = () => {
    setIsReading(false);
  };

  const startRoute = () => {
    const newRoute: Route = {
      id: Date.now().toString(),
      date: new Date(),
      distance: 0,
      events: [],
      synced: false,
    };
    setCurrentRoute(newRoute);
    setIsReading(true);
  };

  const stopRoute = () => {
    if (currentRoute) {
      setRoutes(prev => [currentRoute, ...prev]);
      setCurrentRoute(null);
      setPendingPackets(prev => prev + Math.floor(Math.random() * 50) + 20);
    }
    setIsReading(false);
  };

  const syncData = () => {
    setIsSyncing(true);
    setSyncProgress(0);
    
    const interval = setInterval(() => {
      setSyncProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setIsSyncing(false);
            setPendingPackets(0);
            setRoutes(prev => prev.map(r => ({ ...r, synced: true })));
            setSyncProgress(0);
          }, 500);
          return 100;
        }
        return prev + 10;
      });
    }, 300);
  };

  // Simulate data updates when reading
  useEffect(() => {
    if (!isReading) return;

    const interval = setInterval(() => {
      setLastUpdate(new Date());
      
      const newData = {
        temperature: 20 + Math.random() * 15,
        speed: Math.max(0, vehicleData.speed + (Math.random() - 0.5) * 10),
        voltage: 12.2 + Math.random() * 0.6,
        rpm: Math.max(0, vehicleData.rpm + (Math.random() - 0.5) * 500),
      };
      
      setVehicleData(newData);
      
      // Add to telemetry history (keep last 50 points)
      setTelemetryHistory(prev => [
        ...prev,
        {
          timestamp: new Date(),
          ...newData,
        }
      ].slice(-50));

      // Randomly generate events
      if (Math.random() > 0.85) {
        const eventTypes: Event['type'][] = ['brake', 'acceleration', 'turn'];
        const severities: Event['severity'][] = ['low', 'medium', 'high'];
        
        const newEvent: Event = {
          id: Date.now().toString(),
          type: eventTypes[Math.floor(Math.random() * eventTypes.length)],
          timestamp: new Date(),
          severity: severities[Math.floor(Math.random() * severities.length)],
        };

        setRecentEvents(prev => [newEvent, ...prev].slice(0, 10));
        
        if (currentRoute) {
          setCurrentRoute(prev => prev ? {
            ...prev,
            events: [...prev.events, newEvent],
            distance: prev.distance + Math.random() * 0.5,
          } : null);
        }
      }

      if (currentRoute) {
        setCurrentRoute(prev => prev ? {
          ...prev,
          distance: prev.distance + Math.random() * 0.1,
        } : null);
      }

      setRssi(-50 - Math.floor(Math.random() * 30));
    }, 1000);

    return () => clearInterval(interval);
  }, [isReading, currentRoute, vehicleData.speed, vehicleData.rpm]);

  return (
    <NikoContext.Provider
      value={{
        isConnected,
        isScanning,
        availableDevices,
        rssi,
        connectToDevice,
        disconnect,
        scanDevices,
        bluetoothDevice,
        supportsWebBluetooth,
        isReading,
        vehicleData,
        startReading,
        stopReading,
        lastUpdate,
        telemetryHistory,
        recentEvents,
        routes,
        currentRoute,
        startRoute,
        stopRoute,
        pendingPackets,
        syncProgress,
        isSyncing,
        syncData,
      }}
    >
      {children}
    </NikoContext.Provider>
  );
}

export function useNiko() {
  const context = useContext(NikoContext);
  if (!context) {
    throw new Error('useNiko must be used within NikoProvider');
  }
  return context;
}