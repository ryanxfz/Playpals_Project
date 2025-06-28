import { BrowserRouter, Routes, Route } from "react-router-dom";
import MainFrame from "@/common/layout/MainFrame";
import { routes } from "@/constants";
import { useEffect } from "react";
import { updatePastActivitiesStatus } from "./lib/utils";
import { useQueryClient } from "@tanstack/react-query";

function App() {
  const queryClient = useQueryClient();

  useEffect(() => {
    updatePastActivitiesStatus()
      .then(count => {
        if (count > 0) {
          queryClient.invalidateQueries({ queryKey: ['activities'] });
        }
      })
      .catch(error => console.error("Failed to update activities:", error));
  }, []);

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
