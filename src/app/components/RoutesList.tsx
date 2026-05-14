import { useNiko } from '../context/NikoContext';
import { useNavigate } from 'react-router';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { 
  MapPin, 
  Calendar, 
  Route,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  RefreshCw
} from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export function RoutesList() {
  const navigate = useNavigate();
  const { routes, pendingPackets } = useNiko();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 p-6">
      <div className="max-w-4xl mx-auto pt-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="mb-2">Listagem de Rotas</h1>
            <p className="text-muted-foreground">
              Histórico de rotas registradas
            </p>
          </div>
          <Button onClick={() => navigate('/sync')} variant="outline">
            <RefreshCw className="size-4 mr-2" />
            Sincronizar
            {pendingPackets > 0 && (
              <Badge variant="destructive" className="ml-2">
                {pendingPackets}
              </Badge>
            )}
          </Button>
        </div>

        {pendingPackets > 0 && (
          <Card className="mb-6 border-yellow-500 bg-yellow-50">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <AlertTriangle className="size-5 text-yellow-600 mt-0.5" />
                <div>
                  <p className="font-medium text-yellow-900">Dados pendentes de sincronização</p>
                  <p className="text-sm text-yellow-800">
                    Você tem {pendingPackets} pacotes aguardando sincronização com o servidor.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="space-y-4">
          {routes.length === 0 ? (
            <Card>
              <CardContent className="pt-6 text-center py-12">
                <MapPin className="size-12 mx-auto mb-4 opacity-20" />
                <h3 className="mb-2">Nenhuma rota registrada</h3>
                <p className="text-muted-foreground mb-6">
                  Comece a registrar suas rotas no Dashboard
                </p>
                <Button onClick={() => navigate('/dashboard')}>
                  Ir para Dashboard
                </Button>
              </CardContent>
            </Card>
          ) : (
            routes.map((route) => (
              <Card key={route.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <MapPin className="size-5 text-blue-600 mt-1" />
                      <div>
                        <CardTitle className="text-lg">
                          Rota de {format(route.date, "dd 'de' MMMM", { locale: ptBR })}
                        </CardTitle>
                        <CardDescription>
                          {format(route.date, "HH:mm", { locale: ptBR })} - {format(route.date, "EEEE", { locale: ptBR })}
                        </CardDescription>
                      </div>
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
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
                    <div className="flex items-center gap-2">
                      <Route className="size-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm text-muted-foreground">Distância</p>
                        <p className="font-medium">{route.distance.toFixed(1)} km</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="size-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm text-muted-foreground">Eventos</p>
                        <p className="font-medium">{route.events.length}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="size-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm text-muted-foreground">Data</p>
                        <p className="font-medium">{format(route.date, 'dd/MM/yy')}</p>
                      </div>
                    </div>
                  </div>
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => navigate(`/routes/${route.id}`)}
                  >
                    Ver Detalhes da Rota
                  </Button>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}