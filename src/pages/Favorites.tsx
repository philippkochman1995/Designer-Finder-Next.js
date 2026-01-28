import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

const Favorites = () => {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="container flex-1 py-8">
        <h1 className="font-display text-3xl font-bold">Merkliste</h1>
        <p className="mt-2 text-muted-foreground">
          Hier erscheinen deine gemerkten Designer.
        </p>
      </main>
      <Footer />
    </div>
  );
};

export default Favorites;
