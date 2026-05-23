import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AuthProvider } from "./contexts/AuthContext";
import Home from "./pages/Home";
import { Introduction } from "./pages/about/Introduction";
import { Authentication } from "./pages/about/Authentication";
import { Endpoints } from "./pages/about/Endpoints";
import { Models } from "./pages/about/Models";
import { CodeExample } from "./pages/about/CodeExample";
import { ErrorHandling } from "./pages/about/ErrorHandling";
import { Architecture } from "./pages/about/Architecture";
import { Transformer } from "./pages/about/Transformer";
import { Pretraining } from "./pages/about/Pretraining";
import { Finetuning } from "./pages/about/Finetuning";
import { Inference } from "./pages/about/Inference";
import { SystemPerformance } from "./pages/about/SystemPerformance";
import { Security } from "./pages/about/Security";
import { Team } from "./pages/about/Team";
import { Mission } from "./pages/about/Mission";
import { Careers } from "./pages/about/Careers";
import { FAQ } from "./pages/about/FAQ";
import { Contact } from "./pages/about/Contact";
import { Feedback } from "./pages/about/Feedback";

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/about"} component={Introduction} />
      <Route path={"/about/authentication"} component={Authentication} />
      <Route path={"/about/endpoints"} component={Endpoints} />
      <Route path={"/about/models"} component={Models} />
      <Route path={"/about/code-example"} component={CodeExample} />
      <Route path={"/about/errors"} component={ErrorHandling} />
      <Route path={"/about/architecture"} component={Architecture} />
      <Route path={"/about/transformer"} component={Transformer} />
      <Route path={"/about/pretraining"} component={Pretraining} />
      <Route path={"/about/finetuning"} component={Finetuning} />
      <Route path={"/about/inference"} component={Inference} />
      <Route path={"/about/performance"} component={SystemPerformance} />
      <Route path={"/about/security"} component={Security} />
      <Route path={"/about/team"} component={Team} />
      <Route path={"/about/mission"} component={Mission} />
      <Route path={"/about/careers"} component={Careers} />
      <Route path={"/about/faq"} component={FAQ} />
      <Route path={"/about/contact"} component={Contact} />
      <Route path={"/about/feedback"} component={Feedback} />
      <Route path={"/404"} component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <AuthProvider>
          <TooltipProvider>
            <Toaster richColors position="top-center" />
            <Router />
          </TooltipProvider>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
