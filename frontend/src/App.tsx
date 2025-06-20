import { BrowserRouter, Routes, Route } from "react-router-dom";
import MainFrame from "@/common/layout/MainFrame";
import { routes } from "@/constants";
import { AuthProvider } from "./common/auth/authContext.tsx";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<MainFrame />}>
            {Object.entries(routes).map(([key, route]) => {
              const { path, Element } = route;
              if (path === "/") {
                return <Route key={key} index element={<Element />} />;
              }

              return (
                <Route key={key} path={path.slice(1)} element={<Element />} />
              );
            })}
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
