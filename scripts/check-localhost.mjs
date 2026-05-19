import http from "node:http";

const ports = [3000, 3001, 3002, 3003];
const expectedMarkers = [
  "Matias Barberia",
  "TuAgendaWeb",
  "turnero",
  "/negocios/miq-barbero-shop/logo.svg",
  "__next",
];

function fetchLocalhost(port, path = "/") {
  return new Promise((resolve) => {
    const request = http.get(
      {
        hostname: "localhost",
        port,
        path,
        timeout: 4000,
      },
      (response) => {
        let body = "";

        response.setEncoding("utf8");
        response.on("data", (chunk) => {
          body += chunk;
        });
        response.on("end", () => {
          resolve({
            port,
            path,
            status: response.statusCode,
            body,
            contentType: response.headers["content-type"] ?? "",
          });
        });
      }
    );

    request.on("timeout", () => {
      request.destroy();
      resolve({ port, path, status: "timeout", body: "", contentType: "" });
    });
    request.on("error", () => {
      resolve({ port, path, status: "closed", body: "", contentType: "" });
    });
  });
}

function getTitle(body) {
  const match = body.match(/<title>(.*?)<\/title>/i);
  return match?.[1] ?? "";
}

const results = await Promise.all(
  ports.map(async (port) => {
    const home = await fetchLocalhost(port);

    if (home.status !== 200) {
      return { home, reservar: null, logo: null };
    }

    const [reservar, logo] = await Promise.all([
      fetchLocalhost(port, "/reservar"),
      fetchLocalhost(port, "/negocios/miq-barbero-shop/logo.svg"),
    ]);

    return { home, reservar, logo };
  })
);

console.log("Chequeo de localhost");
console.log("--------------------");

for (const { home, reservar, logo } of results) {
  const title = getTitle(home.body);
  const matchesProject = expectedMarkers.some((marker) =>
    home.body.toLowerCase().includes(marker.toLowerCase())
  );
  const reservarOk = reservar?.status === 200;
  const logoOk = logo?.status === 200 && String(logo.contentType).includes("image/svg");

  console.log(
    [
      `:${home.port}`,
      `status=${home.status}`,
      title ? `title="${title}"` : "sin-title",
      reservarOk ? "/reservar=ok" : "/reservar=no-verificado",
      logoOk ? "logo-svg=ok" : "logo-svg=no-verificado",
      matchesProject && reservarOk ? "turnero-mvp probable" : "otro proyecto/no identificado",
    ].join(" | ")
  );
}
