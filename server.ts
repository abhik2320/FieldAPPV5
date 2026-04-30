import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Log all API requests for debugging
  app.use("/api", (req, res, next) => {
    console.log(`API DEBUG -> ${req.method} ${req.url} - Body:`, JSON.stringify(req.body));
    next();
  });

  // Diagnostic route
  app.get("/api/diagnostic", (req, res) => {
    res.json({
      status: "ok",
      node_env: process.env.NODE_ENV,
      cwd: process.cwd(),
      time: new Date().toISOString()
    });
  });

  // Proxy for SAF Field Login to avoid CORS
  app.post("/api/proxy/login", async (req, res) => {
    const LOGIN_URL = "https://demo.atlantisintel.com:8082/safhook/api/SAFField/login";
    
    try {
      console.log("LOGIN PROXY -> Request for:", req.body.userName);
      const response = await fetch(LOGIN_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
        },
        body: JSON.stringify(req.body),
      });

      const text = await response.text();
      console.log("LOGIN PROXY -> Response Status:", response.status);
      
      try {
        const data = JSON.parse(text);
        res.json(data);
      } catch (e) {
        console.error("LOGIN PROXY -> Parse Error:", text);
        res.status(500).json({ result: false, data: "Invalid JSON: " + text.substring(0, 500) });
      }
    } catch (error: any) {
      console.error("LOGIN PROXY -> Error:", error);
      res.status(500).json({ result: false, data: "Proxy error: " + error.message });
    }
  });

  // Proxy for GetDoctorSummary
  app.post("/api/proxy/doctor-summary", async (req, res) => {
    const url = "https://demo.atlantisintel.com:8082/safhook/api/SAFField/GetDoctorSummary";
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(req.body),
      });
      const text = await response.text();
      console.log(`SUMMARY PROXY -> Status: ${response.status}`);
      if (response.ok && text.trim().startsWith("{")) {
        res.json(JSON.parse(text));
      } else {
        console.error(`SUMMARY PROXY -> Bad response: ${text.substring(0, 200)}`);
        res.status(response.status || 500).json({ 
          result: false, 
          data: `Upstream error (${response.status}): ${text.substring(0, 100)}` 
        });
      }
    } catch (error: any) {
      res.status(500).json({ result: false, data: "Proxy error: " + error.message });
    }
  });

  // Proxy for GetDoctorSpecialistList
  app.post("/api/proxy/specialist-list", async (req, res) => {
    const url = "https://demo.atlantisintel.com:8082/safhook/api/SAFField/GetDoctorSpecialistList";
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(req.body),
      });
      const text = await response.text();
      if (response.ok && text.trim().startsWith("{")) {
        res.json(JSON.parse(text));
      } else {
        res.status(response.status || 500).json({ result: false, data: "Invalid response" });
      }
    } catch (error: any) {
      res.status(500).json({ result: false, data: error.message });
    }
  });

  // Proxy for GetDoctorQualification
  app.post("/api/proxy/qualification-list", async (req, res) => {
    const url = "https://demo.atlantisintel.com:8082/safhook/api/SAFField/GetDoctorQualification";
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(req.body),
      });
      const text = await response.text();
      if (response.ok && text.trim().startsWith("{")) {
        res.json(JSON.parse(text));
      } else {
        res.status(response.status || 500).json({ result: false, data: "Invalid response" });
      }
    } catch (error: any) {
      res.status(500).json({ result: false, data: error.message });
    }
  });

  // Proxy for GetDoctorCategory
  app.post("/api/proxy/doctor-category-list", async (req, res) => {
    const url = "https://demo.atlantisintel.com:8082/safhook/api/SAFField/GetDoctorCategory";
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(req.body),
      });
      const text = await response.text();
      if (response.ok && text.trim().startsWith("{")) {
        res.json(JSON.parse(text));
      } else {
        res.status(response.status || 500).json({ result: false, data: "Invalid response" });
      }
    } catch (error: any) {
      res.status(500).json({ result: false, data: error.message });
    }
  });

  // Proxy for GetAllStateField
  app.post("/api/proxy/state-list", async (req, res) => {
    const url = "https://demo.atlantisintel.com:8082/safhook/api/SAFField/GetAllStateField";
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(req.body),
      });
      const text = await response.text();
      if (response.ok && text.trim().startsWith("{")) {
        res.json(JSON.parse(text));
      } else {
        res.status(response.status || 500).json({ result: false, data: "Invalid response" });
      }
    } catch (error: any) {
      res.status(500).json({ result: false, data: error.message });
    }
  });

  // Proxy for GetCityBaseOnSateId
  app.post("/api/proxy/city-list", async (req, res) => {
    const url = "https://demo.atlantisintel.com:8082/safhook/api/SAFField/GetCityBaseOnSateId";
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(req.body),
      });
      const text = await response.text();
      if (response.ok && text.trim().startsWith("{")) {
        res.json(JSON.parse(text));
      } else {
        res.status(response.status || 500).json({ result: false, data: "Invalid response from City API" });
      }
    } catch (error: any) {
      res.status(500).json({ result: false, data: error.message });
    }
  });

  // Proxy for GetHeadquarterBasedOnStateId
  app.post("/api/proxy/headquarter-list", async (req, res) => {
    const urls = [
      "https://demo.atlantisintel.com:8082/safhook/api/SAFField/GetHeadquarterBasedOnStateId",
    ];
    
    let lastError = null;
    let lastText = "";
    const stateId = req.body.id || req.body.Id || req.body.stateId || req.body.StateId;
    
    for (const url of urls) {
      try {
        const response = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          body: JSON.stringify(req.body),
        });
        const text = await response.text();
        if (response.ok && text.trim().startsWith("{")) {
          const data = JSON.parse(text);
          if (data.result === true) return res.json(data);
        }

        if (stateId) {
          const variants = [{ Id: stateId }, { id: stateId }, { StateId: stateId }, { stateId: stateId }];
          for (const variant of variants) {
            const vRes = await fetch(url, {
              method: "POST",
              headers: { "Content-Type": "application/json", "Accept": "application/json" },
              body: JSON.stringify(variant),
            });
            const vText = await vRes.text();
            if (vRes.ok && vText.trim().startsWith("{")) {
              const vData = JSON.parse(vText);
              if (vData.result === true) return res.json(vData);
            }
          }
        }
        lastError = `Status ${response.status}`;
        lastText = text;
      } catch (error: any) {
        lastError = error.message;
      }
    }
    res.status(500).json({ result: false, data: `All HQ URLs failed: ${lastError}` });
  });

  // Proxy for GetAllTerritoryBasedOnHq
 app.post("/api/proxy/territory-list", async (req, res) => {
  const url = "https://demo.atlantisintel.com:8082/safhook/api/SAFField/GetAllTerritoryBasedOnHq";

  // Extract ID from any possible incoming field
  const hqId = req.body.Headquarterid || req.body.HeadquarterId || req.body.HeadQuarterId || req.body.hqid || req.body.HQID || req.body.Id || req.body.id;

  if (!hqId) {
    return res.status(400).json({
      result: false,
      data: "HeadquarterId/Id is required"
    });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);

  const variants = [
    { HeadquarterId: hqId },
    { HeadQuarterId: hqId },
    { hqid: hqId },
    { HQID: hqId },
    { Headquarterid: hqId },
    { Id: hqId }
  ];

  let lastError = null;
  let lastText = "";

  for (const payload of variants) {
    try {
      console.log(`TERRITORY PROXY -> Trying Payload: ${JSON.stringify(payload)} on ${url}`);
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal
      });

      const text = await response.text();
      lastText = text;
      
      if (response.ok && text.trim().startsWith("{")) {
        const data = JSON.parse(text);
        if (data.result === true) {
          console.log("✅ TERRITORY PROXY -> SUCCESS with payload:", JSON.stringify(payload));
          return res.json(data);
        }
        console.warn(`❌ TERRITORY PROXY -> API returned result:false for payload ${JSON.stringify(payload)}. Message: ${data.data}`);
      } else {
        console.warn(`❌ TERRITORY PROXY -> HTTP ${response.status} for payload ${JSON.stringify(payload)}`);
      }
      lastError = `Status ${response.status} - ${text.substring(0, 100)}`;
    } catch (err: any) {
      console.error(`❌ TERRITORY PROXY -> Attempt failed for ${JSON.stringify(payload)}:`, err.message);
      lastError = err.message;
    }
  }

  res.status(500).json({ 
    result: false, 
    data: "Failed to fetch territory list from upstream after trying all variants",
    lastError,
    lastText: lastText.substring(0, 500)
  });
  
  clearTimeout(timeout);
});
  // Proxy for GetAllAreaBasedOnTerritory
  app.post("/api/proxy/area-list", async (req, res) => {
    const url = "https://demo.atlantisintel.com:8082/safhook/api/SAFField/GetAreaBasedOnTerritoryId";
    
    // Extract ID from any possible incoming field
    const territoryId = req.body.Territoryid || req.body.TerritoryId || req.body.TerrId || req.body.TID || req.body.Id || req.body.id;
    
    if (!territoryId) {
      return res.status(400).json({
        result: false,
        data: "Territoryid is required"
      });
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    const variants = [
      { Territoryid: territoryId },
      { TerritoryId: territoryId },
      { TerrId: territoryId },
      { TID: territoryId },
      { Id: territoryId }
    ];

    let lastError = null;
    let lastText = "";

    for (const payload of variants) {
      try {
        console.log(`AREA PROXY -> Trying Payload: ${JSON.stringify(payload)} on ${url}`);
        const response = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          body: JSON.stringify(payload),
          signal: controller.signal
        });

        const text = await response.text();
        lastText = text;
        
        if (response.ok && text.trim().startsWith("{")) {
          const data = JSON.parse(text);
          if (data.result === true) {
            console.log("✅ AREA PROXY -> SUCCESS with payload:", JSON.stringify(payload));
            return res.json(data);
          }
          console.warn(`❌ AREA PROXY -> API returned result:false for payload ${JSON.stringify(payload)}. Message: ${data.data}`);
        } else {
          console.warn(`❌ AREA PROXY -> HTTP ${response.status} for payload ${JSON.stringify(payload)}`);
        }
        lastError = `Status ${response.status} - ${text.substring(0, 100)}`;
      } catch (err: any) {
        console.error(`❌ AREA PROXY -> Attempt failed for ${JSON.stringify(payload)}:`, err.message);
        lastError = err.message;
      }
    }

    res.status(500).json({ 
      result: false, 
      data: "Failed to fetch area list from upstream after trying all variants",
      lastError,
      lastText: lastText.substring(0, 500)
    });
    
    clearTimeout(timeout);
  });

  // Proxy for GetAllProductAPP
  app.post("/api/proxy/product-list", async (req, res) => {
    const url = "https://demo.atlantisintel.com:8082/safhook/api/SAFField/GetAllProductAPP";
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(req.body),
      });
      const text = await response.text();
      if (response.ok && text.trim().startsWith("{")) {
        res.json(JSON.parse(text));
      } else {
        res.status(response.status || 500).json({ result: false, data: "Invalid response from Product API" });
      }
    } catch (error: any) {
      res.status(500).json({ result: false, data: error.message });
    }
  });

  // Proxy for SaveDoctor
  app.post("/api/proxy/save-doctor", async (req, res) => {
    const url = "https://demo.atlantisintel.com:8082/safhook/api/SAFField/SaveDoctor";
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(req.body),
      });
      const text = await response.text();
      if (response.ok && text.trim().startsWith("{")) {
        res.json(JSON.parse(text));
      } else {
        res.status(response.status || 500).json({ result: false, data: `Save failed (${response.status}): ${text.substring(0, 100)}` });
      }
    } catch (error: any) {
      res.status(500).json({ result: false, data: error.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
