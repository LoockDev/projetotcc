import { useNiko } from '../context/NikoContext';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { 
  Bluetooth, 
  Signal, 
  Clock, 
  Play, 
  Square,
  AlertCircle 
} from 'lucide-react';
import { format } from 'date-fns';
import { useNavigate } from 'react-router';

export function ModuleStatus() {
  const navigate = useNavigate();
  const { 
    isConnected, 
    rssi, 
    lastUpdate, 
    isReading, 
    startReading, 
    stopReading,
    disconnect 
  } = useNiko();

  const getSignalStrength = (rssi: number) => {
    if (rssi > -50) return { label: 'Excelente', color: 'bg-green-500' };
    if (rssi > -60) return { label: 'Bom', color: 'bg-blue-500' };
    if (rssi > -70) return { label: 'Regular', color: 'bg-yellow-500' };
    return { label: 'Fraco', color: 'bg-red-500' };
  };

  const signal = getSignalStrength(rssi);

  const handleStartReading = () => {
    startReading();
    navigate('/dashboard');
  };

  const handleDisconnect = () => {
    disconnect();
    navigate('/');
  };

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
              <Bluetooth className="size-4 mr-2" />
              Conectar ao Módulo
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 p-6">
      <div className="max-w-4xl mx-auto pt-8">
        <div className="mb-6">
          <h1 className="mb-2">Status do Módulo</h1>
          <p className="text-muted-foreground">
            Monitore a conexão e controle a leitura de dados
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 mb-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bluetooth className="size-5" />
                Status da Conexão
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Estado</span>
                  <Badge variant={isConnected ? 'default' : 'secondary'}>
                    {isConnected ? 'Conectado' : 'Desconectado'}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Dispositivo</span>
                  <span className="font-medium">MVI-ESP32</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Signal className="size-5" />
                Intensidade do Sinal
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">RSSI</span>
                  <span className="font-mono font-medium">{rssi} dBm</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Qualidade</span>
                  <Badge className={signal.color}>
                    {signal.label}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="size-5" />
              Última Leitura
            </CardTitle>
            <CardDescription>
              Informações sobre a última atualização de dados
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Timestamp</span>
              <span className="font-mono">
                {lastUpdate ? format(lastUpdate, 'dd/MM/yyyy HH:mm:ss') : 'Nenhuma leitura ainda'}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Controles</CardTitle>
            <CardDescription>
              Inicie ou pare a leitura de dados do módulo
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              {!isReading ? (
                <Button 
                  onClick={handleStartReading} 
                  className="w-full md:col-span-2"
                  size="lg"
                >
                  <Play className="size-4 mr-2" />
                  Iniciar Leitura
                </Button>
              ) : (
                <Button 
                  onClick={stopReading} 
                  variant="destructive"
                  className="w-full md:col-span-2"
                  size="lg"
                >
                  <Square className="size-4 mr-2" />
                  Parar Leitura
                </Button>
              )}
              
              <Button 
                onClick={handleDisconnect}
                variant="outline"
                size="lg"
              >
                Desconectar
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
