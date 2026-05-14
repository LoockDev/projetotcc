import { useNiko } from '../context/NikoContext';
import { useNavigate } from 'react-router';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { 
  Thermometer, 
  Gauge, 
  Battery, 
  Activity,
  AlertTriangle,
  TrendingUp,
  Navigation,
  Circle,
  AlertCircle
} from 'lucide-react';
import { format } from 'date-fns';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export function Dashboard() {
  const navigate = useNavigate();
  const { 
    isConnected,
    isReading,
    vehicleData, 
    telemetryHistory,
    recentEvents, 
    currentRoute, 
    startRoute, 
    stopRoute 
  } = useNiko();
  
  // Format telemetry data for charts
  const chartData = telemetryHistory.map((data, index) => ({
    name: index.toString(),
    time: format(data.timestamp, 'HH:mm:ss'),
    temperatura: parseFloat(data.temperature.toFixed(1)),
    velocidade: parseFloat(data.speed.toFixed(1)),
    voltagem: parseFloat(data.voltage.toFixed(2)),
    rpm: parseFloat(data.rpm.toFixed(0)),
  }));

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 p-6 flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <AlertCircle className="size-12 mx-auto mb-4 text-yellow-600" />
            <h2 className="mb-2">Não Conectado</h2>
            <p className="text-muted-foreground mb-6">
              Você precisa conectar ao módulo ESP32 primeiro
            </p>
            <Button onClick={() => navigate('/')}>
              Conectar ao Módulo
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'brake':
        return <Circle className="size-4" />;
      case 'acceleration':
        return <TrendingUp className="size-4" />;
      case 'turn':
        return <Navigation className="size-4" />;
      default:
        return <AlertTriangle className="size-4" />;
    }
  };

  const getEventLabel = (type: string) => {
    switch (type) {
      case 'brake':
        return 'Frenagem Brusca';
      case 'acceleration':
        return 'Aceleração Forte';
      case 'turn':
        return 'Curva Acentuada';
      default:
        return 'Evento';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high':
        return 'destructive';
      case 'medium':
        return 'default';
      case 'low':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 p-6">
      <div className="max-w-6xl mx-auto pt-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="mb-2">Dashboard em Tempo Real</h1>
            <p className="text-muted-foreground">
              Monitore os dados do veículo em tempo real
            </p>
          </div>
          {currentRoute ? (
            <Button onClick={stopRoute} variant="destructive" size="lg">
              <Circle className="size-4 mr-2 fill-white" />
              Parar Rota
            </Button>
          ) : (
            <Button onClick={startRoute} size="lg" disabled={!isReading}>
              <Circle className="size-4 mr-2 fill-red-500 text-red-500 animate-pulse" />
              Registrar Rota
            </Button>
          )}
        </div>

        {currentRoute && (
          <Card className="mb-6 border-2 border-blue-500 bg-blue-50">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Rota em Andamento</p>
                  <p className="font-medium">
                    Distância: {currentRoute.distance.toFixed(2)} km | Eventos: {currentRoute.events.length}
                  </p>
                </div>
                <Badge variant="default" className="animate-pulse">
                  Gravando
                </Badge>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Temperatura</CardTitle>
              <Thermometer className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{vehicleData.temperature.toFixed(1)}°C</div>
              <p className="text-xs text-muted-foreground mt-1">
                Temperatura do motor
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Velocidade</CardTitle>
              <Gauge className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{vehicleData.speed.toFixed(0)} km/h</div>
              <p className="text-xs text-muted-foreground mt-1">
                Velocidade atual
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Bateria 12V</CardTitle>
              <Battery className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{vehicleData.voltage.toFixed(2)}V</div>
              <p className="text-xs text-muted-foreground mt-1">
                Tensão da bateria
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">RPM Estimado</CardTitle>
              <Activity className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{vehicleData.rpm.toFixed(0)}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Rotações por minuto
              </p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="size-5" />
              Eventos Recentes
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentEvents.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <AlertTriangle className="size-12 mx-auto mb-3 opacity-20" />
                <p>Nenhum evento detectado</p>
                <p className="text-sm">
                  {!isReading ? 'Inicie a leitura para detectar eventos' : 'Eventos aparecerão aqui em tempo real'}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentEvents.slice(0, 5).map((event) => (
                  <div
                    key={event.id}
                    className="flex items-center justify-between p-3 rounded-lg border bg-card"
                  >
                    <div className="flex items-center gap-3">
                      <Badge variant={getSeverityColor(event.severity)}>
                        {getEventIcon(event.type)}
                      </Badge>
                      <div>
                        <p className="font-medium">{getEventLabel(event.type)}</p>
                        <p className="text-sm text-muted-foreground">
                          {format(event.timestamp, 'HH:mm:ss')}
                        </p>
                      </div>
                    </div>
                    <Badge variant="outline" className="capitalize">
                      {event.severity === 'high' ? 'Alta' : event.severity === 'medium' ? 'Média' : 'Baixa'}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {chartData.length > 0 && (
          <>
            <div className="grid gap-6 md:grid-cols-2 mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Velocidade e RPM</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="name" 
                        tick={{ fontSize: 12 }}
                        interval="preserveStartEnd"
                      />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip 
                        labelFormatter={(value) => chartData[parseInt(value)]?.time || ''}
                      />
                      <Legend />
                      <Line 
                        type="monotone" 
                        dataKey="velocidade" 
                        stroke="#3b82f6" 
                        name="Velocidade (km/h)"
                        strokeWidth={2}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="rpm" 
                        stroke="#ef4444" 
                        name="RPM"
                        strokeWidth={2}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Temperatura e Voltagem</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="name" 
                        tick={{ fontSize: 12 }}
                        interval="preserveStartEnd"
                      />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip 
                        labelFormatter={(value) => chartData[parseInt(value)]?.time || ''}
                      />
                      <Legend />
                      <Line 
                        type="monotone" 
                        dataKey="temperatura" 
                        stroke="#f59e0b" 
                        name="Temperatura (°C)"
                        strokeWidth={2}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="voltagem" 
                        stroke="#10b981" 
                        name="Voltagem (V)"
                        strokeWidth={2}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </div>
    </div>
  );
}