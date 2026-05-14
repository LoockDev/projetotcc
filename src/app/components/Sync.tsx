import { useNiko } from '../context/NikoContext';
import { useNavigate } from 'react-router';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Progress } from './ui/progress';
import { Badge } from './ui/badge';
import { 
  Cloud, 
  CloudOff,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Database,
  ArrowLeft
} from 'lucide-react';

export function Sync() {
  const navigate = useNavigate();
  const { pendingPackets, syncProgress, isSyncing, syncData } = useNiko();

  const isSyncComplete = syncProgress === 100 && !isSyncing;
  const hasPendingData = pendingPackets > 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 p-6">
      <div className="max-w-3xl mx-auto pt-8">
        <div className="mb-6">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/routes')}
            className="mb-4"
          >
            <ArrowLeft className="size-4 mr-2" />
            Voltar para Rotas
          </Button>
          <h1 className="mb-2">Sincronização</h1>
          <p className="text-muted-foreground">
            Sincronize seus dados com o servidor
          </p>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="size-5" />
                Status dos Dados
              </CardTitle>
              <CardDescription>
                Informações sobre os dados pendentes de sincronização
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-lg border bg-muted/50">
                  <div>
                    <p className="text-sm text-muted-foreground">Pacotes Pendentes</p>
                    <p className="text-2xl font-bold mt-1">{pendingPackets}</p>
                  </div>
                  {hasPendingData ? (
                    <CloudOff className="size-8 text-yellow-600" />
                  ) : (
                    <Cloud className="size-8 text-green-600" />
                  )}
                </div>

                {hasPendingData && (
                  <div className="flex items-start gap-2 p-3 rounded-lg bg-yellow-50 border border-yellow-200">
                    <AlertCircle className="size-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-medium text-yellow-900">Dados não sincronizados</p>
                      <p className="text-sm text-yellow-800">
                        Sincronize seus dados para garantir backup e acesso em outros dispositivos.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <RefreshCw className={isSyncing ? 'size-5 animate-spin' : 'size-5'} />
                Sincronização
              </CardTitle>
              <CardDescription>
                {isSyncing 
                  ? 'Sincronizando dados com o servidor...' 
                  : isSyncComplete 
                  ? 'Sincronização concluída com sucesso!'
                  : 'Clique no botão abaixo para iniciar a sincronização'
                }
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {isSyncing && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Progresso</span>
                    <span className="font-medium">{syncProgress}%</span>
                  </div>
                  <Progress value={syncProgress} className="h-2" />
                </div>
              )}

              {isSyncComplete && (
                <div className="flex items-center gap-3 p-4 rounded-lg bg-green-50 border border-green-200">
                  <CheckCircle2 className="size-5 text-green-600" />
                  <div>
                    <p className="font-medium text-green-900">Sincronização bem-sucedida</p>
                    <p className="text-sm text-green-800">
                      Todos os dados foram enviados para o servidor.
                    </p>
                  </div>
                </div>
              )}

              <Button 
                onClick={syncData}
                disabled={isSyncing || !hasPendingData}
                className="w-full"
                size="lg"
              >
                {isSyncing ? (
                  <>
                    <RefreshCw className="size-4 mr-2 animate-spin" />
                    Sincronizando...
                  </>
                ) : (
                  <>
                    <Cloud className="size-4 mr-2" />
                    Sincronizar Agora
                  </>
                )}
              </Button>

              {!hasPendingData && !isSyncing && (
                <p className="text-center text-sm text-muted-foreground">
                  Não há dados pendentes para sincronizar
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Informações da Sincronização</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-sm">
                <div className="flex items-start gap-2">
                  <Badge variant="outline" className="mt-0.5">1</Badge>
                  <p className="text-muted-foreground">
                    A sincronização envia dados de rotas, eventos e telemetria para o servidor.
                  </p>
                </div>
                <div className="flex items-start gap-2">
                  <Badge variant="outline" className="mt-0.5">2</Badge>
                  <p className="text-muted-foreground">
                    Certifique-se de estar conectado à internet para uma sincronização bem-sucedida.
                  </p>
                </div>
                <div className="flex items-start gap-2">
                  <Badge variant="outline" className="mt-0.5">3</Badge>
                  <p className="text-muted-foreground">
                    Dados sincronizados ficam disponíveis em todos os seus dispositivos.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
