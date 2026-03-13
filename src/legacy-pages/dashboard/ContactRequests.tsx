"use client";
import { useState, useEffect } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { de } from 'date-fns/locale';
import { Loader2, Mail, MailOpen, Trash2, Inbox } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import type { Database } from '@/integrations/supabase/types';

type ContactRequest = Database['public']['Tables']['contact_requests']['Row'];

export default function ContactRequests() {
  const { designerProfile } = useAuth();
  const [requests, setRequests] = useState<ContactRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deleteRequestId, setDeleteRequestId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const { toast } = useToast();

  const fetchRequests = async () => {
    if (!designerProfile?.id) return;

    try {
      const { data, error } = await supabase
        .from('contact_requests')
        .select('*')
        .eq('designer_id', designerProfile.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setRequests(data || []);
    } catch (error) {
      console.error('Error fetching contact requests:', error);
      toast({
        title: 'Fehler',
        description: 'Anfragen konnten nicht geladen werden.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [designerProfile?.id]);

  const markAsRead = async (id: string, isRead: boolean) => {
    try {
      const { error } = await supabase
        .from('contact_requests')
        .update({ is_read: isRead })
        .eq('id', id);

      if (error) throw error;

      setRequests((prev) =>
        prev.map((r) => (r.id === id ? { ...r, is_read: isRead } : r))
      );
    } catch (error) {
      console.error('Error updating request:', error);
      toast({
        title: 'Fehler',
        description: 'Status konnte nicht aktualisiert werden.',
        variant: 'destructive',
      });
    }
  };

  const deleteRequest = async () => {
    if (!deleteRequestId) return;

    setIsDeleting(true);

    try {
      const { error } = await supabase
        .from('contact_requests')
        .delete()
        .eq('id', deleteRequestId);

      if (error) throw error;

      setRequests((prev) => prev.filter((r) => r.id !== deleteRequestId));
      setDeleteRequestId(null);

      toast({
        title: 'Anfrage gelöscht',
        description: 'Die Kontaktanfrage wurde entfernt.',
      });
    } catch (error) {
      console.error('Error deleting request:', error);
      toast({
        title: 'Fehler',
        description: 'Anfrage konnte nicht gelöscht werden.',
        variant: 'destructive',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const unreadCount = requests.filter((r) => !r.is_read).length;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Kontaktanfragen</h1>
          <p className="text-muted-foreground">
            {requests.length} Anfragen{unreadCount > 0 && ` (${unreadCount} ungelesen)`}
          </p>
        </div>
      </div>

      {requests.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Inbox className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-lg font-medium">Keine Kontaktanfragen</p>
            <p className="text-muted-foreground">
              Sobald jemand dich kontaktiert, erscheinen die Anfragen hier.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {requests.map((request) => (
            <Card
              key={request.id}
              className={request.is_read ? 'opacity-75' : 'border-primary/50'}
            >
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2 min-w-0">
                    {request.is_read ? (
                      <MailOpen className="h-5 w-5 shrink-0 text-muted-foreground mt-0.5" />
                    ) : (
                      <Mail className="h-5 w-5 shrink-0 text-primary mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <CardTitle className="text-lg flex items-center gap-2 flex-wrap">
                        {request.sender_name}
                        {!request.is_read && <Badge variant="default">Neu</Badge>}
                      </CardTitle>
                      <CardDescription>
                        <a
                          href={`mailto:${request.sender_email}`}
                          className="hover:underline"
                        >
                          {request.sender_email}
                        </a>
                      </CardDescription>
                      <p className="text-sm text-muted-foreground">
                        {formatDistanceToNow(new Date(request.created_at), {
                          addSuffix: true,
                          locale: de,
                        })}
                      </p>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap text-sm mb-4">{request.message}</p>
                <div className="flex flex-col sm:flex-row justify-end gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => markAsRead(request.id, !request.is_read)}
                  >
                    {request.is_read ? (
                      <>
                        <Mail className="mr-2 h-4 w-4" />
                        Als ungelesen markieren
                      </>
                    ) : (
                      <>
                        <MailOpen className="mr-2 h-4 w-4" />
                        Als gelesen markieren
                      </>
                    )}
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => setDeleteRequestId(request.id)}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Löschen
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteRequestId} onOpenChange={() => setDeleteRequestId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Anfrage löschen?</AlertDialogTitle>
            <AlertDialogDescription>
              Möchtest du diese Kontaktanfrage wirklich löschen?
              Diese Aktion kann nicht rückgängig gemacht werden.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Abbrechen</AlertDialogCancel>
            <AlertDialogAction
              onClick={deleteRequest}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Löschen
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
