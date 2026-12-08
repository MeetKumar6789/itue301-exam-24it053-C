// Logs each request after its final response status is known.
function requestLogger(request, response, next) {
  const startedAt = process.hrtime.bigint();

  response.on("finish", () => {
    const elapsedMs = Number(process.hrtime.bigint() - startedAt) / 1e6;
    console.log(
      `[${request.method}] [${request.originalUrl.split("?")[0]}] [${response.statusCode}] [${elapsedMs.toFixed(2)} ms]`,
    );
  });

  next();
}

export default requestLogger;
