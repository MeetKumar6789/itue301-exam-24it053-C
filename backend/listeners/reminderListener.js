import appointmentEvents from "../events/appointmentEvents.js";

function delay(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

// Simulates sending a reminder without blocking the appointment response.
async function sendReminder({ appointmentNo, doctorName, date, timeSlot }) {
  const details = `appointment=${appointmentNo} doctor=${doctorName} date=${date} time=${timeSlot}`;
  console.log(`[REMINDER] start [${new Date().toISOString()}] ${details}`);

  try {
    await delay(2000);
    console.log(`[REMINDER] done [${new Date().toISOString()}] ${details}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`[REMINDER] error [${new Date().toISOString()}] ${message}`);
  }
}

appointmentEvents.on("appointment-booked", (appointment) => {
  void sendReminder(appointment).catch((error) => {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`[REMINDER] error [${new Date().toISOString()}] ${message}`);
  });
});
