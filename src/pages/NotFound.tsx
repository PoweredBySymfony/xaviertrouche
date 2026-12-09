import { Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

const NotFound = () => (
  <div className="min-h-screen bg-background flex flex-col">
    <Header />
    <main id="main" tabIndex={-1} className="flex-1 flex items-center justify-center pt-32 pb-24 outline-none">
      <div className="text-center card-soft px-10 py-12 max-w-md mx-4">
        <p className="text-6xl font-display font-bold text-primary">404</p>
        <h1 className="text-2xl mt-4">Page introuvable</h1>
        <p className="text-muted-foreground mt-2">Cette adresse ne correspond à aucune page du site.</p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center h-11 px-6 rounded-full bg-primary text-primary-foreground text-sm font-semibold"
        >
          Retour à l'accueil
        </Link>
      </div>
    </main>
    <Footer />
  </div>
);

export default NotFound;
