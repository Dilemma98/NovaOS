
import { useEffect, useState } from 'react';
import WidgetDragHandle from "./widgetDragHandle";
import './clock.css';

// Defines the structure of the clock data
type ClockData = {
  time: string
  date: string
}

function Clock() {
  const [clock, setClock] = useState<ClockData>({
    time: '',
    date: ''
  })

  useEffect(() => {
    // Updates the time and date
    const updateClock = () => {
      const now = new Date()

      setClock({
        time: now.toLocaleTimeString('sv-SE', {
          hour: '2-digit',
          minute: '2-digit'
        }),
        date: now.toLocaleDateString('sv-SE', {
          weekday: 'long',
          day: 'numeric',
          month: 'long'
        })
      })
    }

    updateClock()

    const interval = window.setInterval(updateClock, 1000)

    return () => window.clearInterval(interval)
  }, [])

  return (
    <div className="clock">
      <WidgetDragHandle />
      <h1 className="clock-time">{clock.time}</h1>
      <p className="clock-date">{clock.date}</p>
    </div>
  )
}

export default Clock
