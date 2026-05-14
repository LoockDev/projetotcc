import { useParams, useNavigate } from 'react-router';
import { useNiko } from '../context/NikoContext';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { 
  ArrowLeft,
  MapPin,
  Route as RouteIcon,
  AlertTriangle,
  Calendar,
  Clock,
  TrendingUp,
  Navigation,
  Circle,
  CheckCircle2,
  XCircle
} from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export function RouteDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { routes } = useNiko();

  const route = routes.find(r => r.id === id);

  if (!route) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 p-6 flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <AlertTriangle className="size-12 mx-auto mb-4 text-yellow-600" />
            <h2 className="mb-2">Rota não encontrada</h2>
            <p className="text-muted-foreground mb-6">
              A rota solicitada não existe ou foi removida.
            </p>
            <Button onClick={() => navigate('/routes')}>
              <ArrowLeft className="size-4 mr-2" />
              Voltar para Rotas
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

  const getSeverityLabel = (severity: string) => {
    switch (severity) {
      case 'high':
        return 'Alta';
      case 'medium':
        return 'Média';
      case 'low':
        return 'Baixa';
      default:
        return severity;
    }
  };

  // Calculate statistics
  const highSeverityEvents = route.events.filter(e => e.severity === 'high').length;
  const mediumSeverityEvents = route.events.filter(e => e.severity === 'medium').length;
  const lowSeverityEvents = route.events.filter(e => e.severity === 'low').length;

  // Mock map data (in a real app, this would come from GPS data)
  const mapPoints = [
    { lat: -23.5505, lng: -46.6333 },
    { lat: -23.5515, lng: -46.6343 },
    { lat: -23.5525, lng: -46.6353 },
    { lat: -23.5535, lng: -46.6363 },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 p-6">
      <div className="max-w-6xl mx-auto pt-8">
        <div className="mb-6">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/routes')}
            className="mb-4"
          >
            <ArrowLeft className="size-4 mr-2" />
            Voltar para Rotas
          </Button>
          <div className="flex items-start justify-between">
            <div>
              <h1 className="mb-2">Detalhes da Rota</h1>
              <p className="text-muted-foreground">
                {format(route.date, "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
              </p>
            </div>
            {route.synced ? (
              <Badge variant="outline" className="gap-1">
                <CheckCircle2 className="size-3" />
                Sincronizado
              </Badge>
            ) : (
              <Badge variant="secondary" className="gap-1">
                <XCircle className="size-3" />
                Pendente
              </Badge>
            )}
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid gap-6 md:grid-cols-4 mb-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Distância</CardTitle>
              <RouteIcon className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{route.distance.toFixed(1)} km</div>
              <p className="text-xs text-muted-foreground mt-1">
                Distância percorrida
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Eventos</CardTitle>
              <AlertTriangle className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{route.events.length}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Total de eventos
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Horário</CardTitle>
              <Clock className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{format(route.date, 'HH:mm')}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Início da rota
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Data</CardTitle>
              <Calendar className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{format(route.date, 'dd/MM')}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {format(route.date, 'yyyy')}
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 md:grid-cols-2 mb-6">
          {/* Map Visualization */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="size-5" />
                Visualização da Rota
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative aspect-video bg-muted rounded-lg overflow-hidden">
                {/* Mock map - In production, use Google Maps, Mapbox, or Leaflet */}
                <div className="absolute inset-0 bg-gradient-to-br from-blue-100 to-green-100">
                  <svg className="w-full h-full" viewBox="0 0 400 300">
                    {/* Route path */}
                    <path
                      d="M 50 250 Q 150 200, 200 150 T 350 50"
                      stroke="#3b82f6"
                      strokeWidth="4"
                      fill="none"
                      strokeLinecap="round"
                    />
                    
                    {/* Start point */}
                    <circle cx="50" cy="250" r="8" fill="#10b981" stroke="white" strokeWidth="2" />
                    <text x="50" y="270" textAnchor="middle" fontSize="12" fill="#059669">
                      Início
                    </text>
                    
                    {/* End point */}
                    <circle cx="350" cy="50" r="8" fill="#ef4444" stroke="white" strokeWidth="2" />
                    <text x="350" y="40" textAnchor="middle" fontSize="12" fill="#dc2626">
                      Fim
                    </text>
                    
                    {/* Event markers */}
                    {route.events.slice(0, 3).map((_, idx) => {
                      const x = 50 + (idx + 1) * 100;
                      const y = 250 - (idx + 1) * 60;
                      return (
                        <circle 
                          key={idx} 
                          cx={x} 
                          cy={y} 
                          r="6" 
                          fill="#f59e0b" 
                          stroke="white" 
                          strokeWidth="2"
                        />
                      );
                    })}
                  </svg>
                </div>
                <div className="absolute bottom-2 right-2 bg-white/90 px-2 py-1 rounded text-xs">
                  Visualização simulada
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  <div className="size-3 rounded-full bg-green-500" />
                  <span className="text-sm">Ponto Inicial</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="size-3 rounded-full bg-red-500" />
                  <span className="text-sm">Ponto Final</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="size-3 rounded-full bg-amber-500" />
                  <span className="text-sm">Eventos</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-0.5 w-3 bg-blue-500" />
                  <span className="text-sm">Trajeto</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Event Statistics */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="size-5" />
                Estatísticas de Eventos
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 rounded-lg bg-red-50 border border-red-200">
                  <div className="flex items-center gap-3">
                    <div className="size-10 rounded-full bg-red-500 flex items-center justify-center text-white font-bold">
                      {highSeverityEvents}
                    </div>
                    <div>
                      <p className="font-medium">Eventos de Alta Severidade</p>
                      <p className="text-sm text-muted-foreground">Requerem atenção imediata</p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg bg-yellow-50 border border-yellow-200">
                  <div className="flex items-center gap-3">
                    <div className="size-10 rounded-full bg-yellow-500 flex items-center justify-center text-white font-bold">
                      {mediumSeverityEvents}
                    </div>
                    <div>
                      <p className="font-medium">Eventos de Média Severidade</p>
                      <p className="text-sm text-muted-foreground">Monitoramento necessário</p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg bg-blue-50 border border-blue-200">
                  <div className="flex items-center gap-3">
                    <div className="size-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold">
                      {lowSeverityEvents}
                    </div>
                    <div>
                      <p className="font-medium">Eventos de Baixa Severidade</p>
                      <p className="text-sm text-muted-foreground">Dentro dos padrões normais</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t">
                <p className="text-sm text-muted-foreground text-center">
                  Total: <span className="font-medium text-foreground">{route.events.length} eventos</span> detectados
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Timeline of Events */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="size-5" />
              Timeline de Eventos
            </CardTitle>
          </CardHeader>
          <CardContent>
            {route.events.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <AlertTriangle className="size-12 mx-auto mb-3 opacity-20" />
                <p>Nenhum evento registrado nesta rota</p>
              </div>
            ) : (
              <div className="relative">
                {/* Timeline line */}
                <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-border" />
                
                <div className="space-y-6">
                  {route.events.map((event, index) => (
                    <div key={event.id} className="relative flex gap-4">
                      {/* Timeline dot */}
                      <div className="relative z-10 flex-shrink-0">
                        <Badge 
                          variant={getSeverityColor(event.severity)}
                          className="size-12 rounded-full flex items-center justify-center p-0"
                        >
                          {getEventIcon(event.type)}
                        </Badge>
                      </div>
                      
                      {/* Event card */}
                      <Card className="flex-1">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <p className="font-medium">{getEventLabel(event.type)}</p>
                              <p className="text-sm text-muted-foreground">
                                {format(event.timestamp, "HH:mm:ss - dd/MM/yyyy")}
                              </p>
                            </div>
                            <Badge variant="outline" className="capitalize">
                              Severidade: {getSeverityLabel(event.severity)}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <MapPin className="size-3" />
                            <span>Evento #{index + 1} da rota</span>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
