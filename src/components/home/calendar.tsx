
import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import './calendar.css';
import WidgetDragHandle from "./widgetDragHandle";

// Swedish weekday labels, starting on Monday
const weekdays = ['M', 'T', 'O', 'T', 'F', 'L', 'S']

function Calendar() {
  const today = new Date()

  const [currentMonth, setCurrentMonth] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1)
  )

  const year = currentMonth.getFullYear()
  const month = currentMonth.getMonth()

  const monthName = currentMonth.toLocaleDateString('sv-SE', {
    month: 'long',
    year: 'numeric'
  })

  // Calculate the number of days in the current month
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  // Calculate empty spaces before the first day
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7

  const days: (number | null)[] = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1)
  ]

  const changeMonth = (direction: number) => {
    setCurrentMonth(new Date(year, month + direction, 1))
  }

  return (
    <div className="calendar">
      <WidgetDragHandle />
      <div className="calendar-heading">
        <h2>{monthName}</h2>

        <div className="calendar-navigation">
          <button
            type="button"
            onClick={() => changeMonth(-1)}
            aria-label="Föregående månad"
          >
            <ChevronLeft size={18} />
          </button>

          <button
            type="button"
            onClick={() => changeMonth(1)}
            aria-label="Nästa månad"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <div className="calendar-grid">
        {weekdays.map((day, index) => (
          <span className="calendar-weekday" key={index}>
            {day}
          </span>
        ))}

        {days.map((day, index) => {
          const isToday =
            day === today.getDate() &&
            month === today.getMonth() &&
            year === today.getFullYear()

          return (
            <span
              key={index}
              className={`calendar-day ${isToday ? 'today' : ''} ${day === null ? 'empty' : ''}`}
            >
              {day}
            </span>
          )
        })}
      </div>
    </div>
  )
}

export default Calendar
