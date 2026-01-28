import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

const Designers = () => {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="container flex-1 py-8">
        <h1 className="font-display text-3xl font-bold">Designer finden</h1>
        <p className="mt-2 text-muted-foreground">
          Die Designer-Übersicht wird in Phase 2 implementiert.
        </p>
      </main>
      <Footer />
    </div>
  );
};

export default Designers;
