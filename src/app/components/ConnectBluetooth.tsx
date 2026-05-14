import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useNiko } from '../context/NikoContext';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Bluetooth, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { Badge } from './ui/badge';

export function ConnectBluetooth() {
  const navigate = useNavigate();
  const { isConnected, isScanning, availableDevices, scanDevices, connectToDevice, supportsWebBluetooth } = useNiko();
  const [connecting, setConnecting] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState<string | null>(null);

  const handleConnect = async (deviceName: string) => {
    setSelectedDevice(deviceName);
    setConnecting(true);
    
    try {
      await connectToDevice(deviceName);
      setTimeout(() => {
        setConnecting(false);
        navigate('/status');
      }, 1500);
    } catch (error) {
      setConnecting(false);
      console.error('Connection failed:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 p-6">
      <div className="max-w-2xl mx-auto pt-12">
        <div className="text-center mb-8">
          <h1 className="mb-2">Conectar ao Módulo ESP32</h1>
          <p className="text-muted-foreground">
            Procure e conecte-se ao dispositivo de telemetria veicular
          </p>
        </div>

        {!supportsWebBluetooth && (
          <Card className="mb-6 border-yellow-500 bg-yellow-50">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <AlertCircle className="size-5 text-yellow-600 mt-0.5" />
                <div>
                  <p className="font-medium text-yellow-900">Web Bluetooth não suportado</p>
                  <p className="text-sm text-yellow-800">
                    Seu navegador não suporta Web Bluetooth API. Use Chrome, Edge ou Opera para conexão real com ESP32.
                    Modo de simulação está ativo.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {supportsWebBluetooth && (
          <Card className="mb-6 border-blue-500 bg-blue-50">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <Bluetooth className="size-5 text-blue-600 mt-0.5" />
                <div>
                  <p className="font-medium text-blue-900">Modo de Demonstração Ativo</p>
                  <p className="text-sm text-blue-800">
                    A aplicação está em modo de simulação com dados gerados automaticamente. 
                    Para conectar com um dispositivo ESP32 real, use este app em Chrome/Edge/Opera fora de iframe.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bluetooth className="size-5" />
              Dispositivos Bluetooth
              {supportsWebBluetooth && (
                <Badge variant="outline" className="ml-auto">
                  API Ativa
                </Badge>
              )}
            </CardTitle>
            <CardDescription>
              {isConnected ? 'Conectado com sucesso!' : 'Aguardando conexão...'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={scanDevices}
              disabled={isScanning || connecting}
              className="w-full mb-6"
            >
              {isScanning ? (
                <>
                  <Loader2 className="size-4 mr-2 animate-spin" />
                  Procurando dispositivos...
                </>
              ) : (
                <>
                  <Bluetooth className="size-4 mr-2" />
                  Buscar dispositivos via Bluetooth
                </>
              )}
            </Button>

            <div className="space-y-3">
              {availableDevices.map((device) => (
                <Card key={device} className="border-2 hover:border-blue-500 transition-colors">
                  <CardContent className="flex items-center justify-between p-4">
                    <div className="flex items-center gap-3">
                      <Bluetooth className="size-5 text-blue-600" />
                      <div>
                        <p className="font-medium">{device}</p>
                        <p className="text-sm text-muted-foreground">ESP32 Device</p>
                      </div>
                    </div>
                    <Button
                      onClick={() => handleConnect(device)}
                      disabled={connecting || isConnected}
                      variant={isConnected ? 'outline' : 'default'}
                    >
                      {connecting && selectedDevice === device ? (
                        <>
                          <Loader2 className="size-4 mr-2 animate-spin" />
                          Conectando...
                        </>
                      ) : isConnected ? (
                        <>
                          <CheckCircle2 className="size-4 mr-2" />
                          Conectado
                        </>
                      ) : (
                        'Conectar'
                      )}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>

            {!isScanning && availableDevices.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <Bluetooth className="size-12 mx-auto mb-3 opacity-20" />
                <p>Nenhum dispositivo encontrado</p>
                <p className="text-sm">Clique em "Buscar dispositivos" para iniciar</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}