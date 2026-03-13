"use client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { MembershipCard } from "@/components/dashboard/MembershipCard";

export default function Settings() {
  const { profile } = useAuth();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Einstellungen</h1>
        <p className="text-muted-foreground">Verwalte deine Kontoeinstellungen</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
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
              <p>{profile?.full_name || "Nicht angegeben"}</p>
            </div>
          </CardContent>
        </Card>

        <MembershipCard />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Konto löschen</CardTitle>
          <CardDescription>Schade Marmelade.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Um dein Konto zu löschen, kontaktiere bitte unser Support-Team unter support@designer-finder.com
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
