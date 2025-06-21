import { BrowserRouter, Routes, Route } from "react-router-dom";
import MainFrame from "@/common/layout/MainFrame";
import { routes } from "@/constants";

function App() {
  return (
    <BrowserRouter>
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
    </BrowserRouter>
  );
}

export default App;
