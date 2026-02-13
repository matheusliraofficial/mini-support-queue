// App.tsx
import { ToastProvider } from "./components/Toast";
import { AppContent } from "./components";

const App = () => (
  <ToastProvider>
    <AppContent />
  </ToastProvider>
);

export default App;
