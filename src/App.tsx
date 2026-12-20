import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Portfolio from "./pages/Portfolio";
import Apprentissage from "./pages/Apprentissage";
import NotFound from "./pages/NotFound";
import ProjectPage from "./pages/ProjectPage";
import ExperiencePage from "./pages/ExperiencePage";
import RealisationPage from "./pages/RealisationPage";
import ScrollToTop from "./components/ScrollToTop";
import PageTracking from "./components/PageTracking";
import { BlogPostPage } from "./pages/BlogPostPage";
import { MetierPage } from "./pages/MetierPage";
import { metiers } from "./data/metiers";
import { AppPage } from "./pages/AppPage";
import { ContactPage } from "./pages/ContactPage";
import { BlogIndexPage } from "./pages/BlogIndexPage";
import { apps } from "./data/apps";

// Admin locale du blog : uniquement avec le serveur de développement, absente du build.
const BlogAdminPage = import.meta.env.DEV ? lazy(() => import("./pages/BlogAdminPage")) : null;

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <>
        <ScrollToTop />
        <PageTracking />
        <Routes>
          <Route path="/" element={<Index />} />
          {metiers.map(metier => <Route key={metier.path} path={metier.path} element={<MetierPage metier={metier} />} />)}
          {apps.map(app => <Route key={app.path} path={app.path} element={<AppPage key={app.slug} app={app} />} />)}
          <Route path="/contact/" element={<ContactPage />} />
          <Route path="/portfolio" element={<Portfolio />} />
          <Route path="/apprentissage" element={<Apprentissage />} />
          <Route path="/blog/" element={<BlogIndexPage />} />
          <Route path="/blog/:slug" element={<BlogPostPage />} />
          <Route path="/project/:slug" element={<ProjectPage />} />
          <Route path="/experience/:slug" element={<ExperiencePage />} />
          <Route path="/realisation/:slug" element={<RealisationPage />} />
          {BlogAdminPage && <Route path="/admin/blog" element={<Suspense fallback={null}><BlogAdminPage /></Suspense>} />}
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
