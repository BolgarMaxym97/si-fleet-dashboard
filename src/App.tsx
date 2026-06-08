import { useState } from 'react';
import { useVehicles } from './api/useVehicles';
import { VehicleList } from './components/VehicleList';
import { VehicleMap } from './components/VehicleMap';
import './App.css';

function App() {
  const { data: vehicles = [], isError, isLoading } = useVehicles();
  const [selectedId, setSelectedId] = useState<string | null>(null);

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
    </div>
  );
}

export default App;
