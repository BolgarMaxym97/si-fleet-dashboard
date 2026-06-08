import { useState } from 'react';
import { useVehicles } from './api/useVehicles';
import { useAssistant } from './api/useAssistant';
import { VehicleList } from './components/VehicleList';
import { VehicleMap } from './components/VehicleMap';
import { AssistantChat } from './components/AssistantChat';
import './App.css';

function App() {
  const { data: vehicles = [], isError, isLoading } = useVehicles();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const assistant = useAssistant();

  return (
    <div className="layout">
      <VehicleList
        vehicles={vehicles}
        selectedId={selectedId}
        onSelect={setSelectedId}
      />
      <main className="map-pane">
        {isError && (
          <div className="banner banner--error">
            API unreachable — showing last known data.
          </div>
        )}
        {isLoading && <div className="banner">Loading vehicles…</div>}
        <VehicleMap
          vehicles={vehicles}
          selectedId={selectedId}
          onSelect={setSelectedId}
        />
      </main>
      <AssistantChat
        open={chatOpen}
        onToggle={() => setChatOpen((o) => !o)}
        {...assistant}
      />
    </div>
  );
}

export default App;
