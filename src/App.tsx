import { Window } from "./components/retro/Window";
import { SettingsProvider } from "./context/SettingsContext";
import { LogView } from "./views/LogView";
import "./components/retro/retro.css";

function App() {
  return (
    <SettingsProvider>
      <Window title="Stechuhr 3000">
        <LogView />
      </Window>
    </SettingsProvider>
  );
}

export default App;
