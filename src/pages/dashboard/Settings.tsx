import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { Badge } from '@/components/ui/badge';

export default function Settings() {
  const { profile, designerProfile } = useAuth();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Einstellungen</h1>
        <p className="text-muted-foreground">
          Verwalte deine Kontoeinstellungen
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Konto-Informationen</CardTitle>
          <CardDescription>Deine grundlegenden Kontodaten</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-1">
            <p className="text-sm font-medium text-muted-foreground">E-Mail</p>
            <p>{profile?.email}</p>
          </div>
          <div className="grid gap-1">
            <p className="text-sm font-medium text-muted-foreground">Name</p>
            <p>{profile?.full_name || 'Nicht angegeben'}</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Mitgliedschaft</CardTitle>
          <CardDescription>Dein aktueller Mitgliedschaftsstatus</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-sm">
              Kostenlos
            </Badge>
            <span className="text-sm text-muted-foreground">
              Kontaktiere uns für ein Upgrade
            </span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Gefahrenzone</CardTitle>
          <CardDescription>Irreversible Aktionen</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Um dein Konto zu löschen, kontaktiere bitte unser Support-Team.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
