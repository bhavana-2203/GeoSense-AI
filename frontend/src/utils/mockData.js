
const DEFAULT_REPORTS = [
  {
    id: 101,
    title: "Severe Potholes near Benz Circle",
    description: "Large deep potholes in the middle of the road causing vehicles to swerve dangerously, causing traffic backlog.",
    category: "Mobility",
    status: "Open",
    priority: "High",
    priority_score: 75.0,
    latitude: 16.5085,
    longitude: 80.6475,
    address: "Benz Circle, Vijayawada, Andhra Pradesh",
    image_url: null,
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), 
    ai_analysis: {
      extracted_tags: ["road", "pothole", "safety"],
      mitigation_steps: "Deploy warning cones and schedule emergency asphalt patchwork.",
      ai_severity_base: 65.0,
      density_cluster_count: 2,
      engine_source: "Gemini AI Engine (Mock)"
    }
  },
  {
    id: 102,
    title: "Overflowing Garbage Dumpster",
    description: "Garbage has not been collected for three days. Dumpster is overflowing, attracting stray animals and blocking the pedestrian walk.",
    category: "Waste Management",
    status: "Open",
    priority: "Medium",
    priority_score: 45.0,
    latitude: 16.5120,
    longitude: 80.6235,
    address: "Gopal Reddy Road, Governorpet, Vijayawada",
    image_url: null,
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), 
    ai_analysis: {
      extracted_tags: ["waste", "sanitation", "dumpster"],
      mitigation_steps: "Dispatch heavy waste collection truck and clean surrounding area.",
      ai_severity_base: 45.0,
      density_cluster_count: 0,
      engine_source: "Gemini AI Engine (Mock)"
    }
  },
  {
    id: 103,
    title: "Flickering Streetlights on Corner Lane",
    description: "Streetlight at the corner of the lane is flickering constantly, leaving the pathway completely dark at night.",
    category: "Utilities",
    status: "Resolved",
    priority: "Low",
    priority_score: 25.0,
    latitude: 16.5185,
    longitude: 80.6620,
    address: "Kamayya Thopu Rd, Patamata, Vijayawada",
    image_url: null,
    created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    ai_analysis: {
      extracted_tags: ["utilities", "streetlight", "lighting"],
      mitigation_steps: "Replace defective LED bulb fixture on pole #12.",
      ai_severity_base: 25.0,
      density_cluster_count: 0,
      engine_source: "Gemini AI Engine (Mock)"
    }
  },
  {
    id: 104,
    title: "Drinking Water Pipe Burst",
    description: "Main water pipeline has burst, causing thousands of gallons of water to flood the street and dropping utility pressure.",
    category: "Utilities",
    status: "In Progress",
    priority: "High",
    priority_score: 85.0,
    latitude: 16.5050,
    longitude: 80.6510,
    address: "Mahanadu Road, Benz Circle Area, Vijayawada",
    image_url: null,
    created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    ai_analysis: {
      extracted_tags: ["utilities", "water-leak", "flooding"],
      mitigation_steps: "Shut off main valve immediately and dispatch pipe welding crew.",
      ai_severity_base: 65.0,
      density_cluster_count: 2,
      engine_source: "Gemini AI Engine (Mock)"
    }
  },
  {
    id: 105,
    title: "Open Manhole near School Gate",
    description: "A manhole cover is missing right next to the school entrance, posing an extreme immediate safety risk to children.",
    category: "Hazard",
    status: "Open",
    priority: "Critical",
    priority_score: 95.0,
    latitude: 16.5035,
    longitude: 80.6460,
    address: "Ramachandra Nagar, Vijayawada",
    image_url: null,
    created_at: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(), 
    ai_analysis: {
      extracted_tags: ["hazard", "safety", "manhole"],
      mitigation_steps: "Install temporary barricade over the open hole within 1 hour. Fabricate and install replacement cover.",
      ai_severity_base: 85.0,
      density_cluster_count: 2,
      engine_source: "Gemini AI Engine (Mock)"
    }
  },
  {
    id: 106,
    title: "Broken Traffic Signal at Junction",
    description: "Traffic signal light is stuck on red in all directions, causing massive gridlock and near-miss accidents.",
    category: "Mobility",
    status: "Resolved",
    priority: "High",
    priority_score: 70.0,
    latitude: 16.4950,
    longitude: 80.6580,
    address: "Kanuru Road, Vijayawada",
    image_url: null,
    created_at: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    ai_analysis: {
      extracted_tags: ["mobility", "traffic", "signal"],
      mitigation_steps: "Dispatch traffic police to direct cars manually and reboot signal controller.",
      ai_severity_base: 70.0,
      density_cluster_count: 0,
      engine_source: "Gemini AI Engine (Mock)"
    }
  }
];

export function initializeMockStorage() {
  if (!localStorage.getItem('geosense_mock_reports')) {
    localStorage.setItem('geosense_mock_reports', JSON.stringify(DEFAULT_REPORTS));
  }
}

export function getMockReports() {
  initializeMockStorage();
  const data = JSON.parse(localStorage.getItem('geosense_mock_reports'));
  return data.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

export function updateMockReportStatus(reportId, newStatus) {
  initializeMockStorage();
  const reports = getMockReports();
  const updated = reports.map(r => {
    if (r.id === parseInt(reportId) || r.id === reportId) {
      return { ...r, status: newStatus };
    }
    return r;
  });
  localStorage.setItem('geosense_mock_reports', JSON.stringify(updated));
  return updated.find(r => r.id === parseInt(reportId) || r.id === reportId);
}

export function addMockReport(formData) {
  initializeMockStorage();
  const reports = getMockReports();

  const description = formData.get('description') || '';
  const lat = parseFloat(formData.get('latitude'));
  const lng = parseFloat(formData.get('longitude'));
  const address = formData.get('address') || 'Pinned Map Location, Vijayawada';
  const imageFile = formData.get('image');

  let category = "Infrastructure";
  let title = "Civic Incident Reported";
  let tags = ["civic"];
  let severity = 50;
  let mitigation = "Dispatch inspections team to survey site and schedule maintenance.";

  const descLower = description.toLowerCase();
  if (descLower.includes("pothole") || descLower.includes("road") || descLower.includes("street") || descLower.includes("pavement")) {
    category = "Mobility";
    title = "Road surface deformation detected";
    tags = ["road", "pothole", "safety"];
    severity = 65;
    mitigation = "Deploy warning signs and schedule emergency asphalt patchwork.";
  } else if (descLower.includes("garbage") || descLower.includes("waste") || descLower.includes("trash") || descLower.includes("dumpster")) {
    category = "Waste Management";
    title = "Refuse accumulation reported";
    tags = ["waste", "sanitation", "hygiene"];
    severity = 40;
    mitigation = "Route sanitation collection truck for prompt cleanup within 24 hours.";
  } else if (descLower.includes("light") || descLower.includes("lamp") || descLower.includes("dark") || descLower.includes("bulb")) {
    category = "Utilities";
    title = "Street light outage";
    tags = ["lighting", "utilities", "safety"];
    severity = 30;
    mitigation = "Assign field electrician to verify power line and replace defective bulbs.";
  } else if (descLower.includes("water") || descLower.includes("leak") || descLower.includes("pipe") || descLower.includes("burst") || descLower.includes("flood")) {
    category = "Utilities";
    title = "Water supply line fault";
    tags = ["utilities", "water-leak", "pressure"];
    severity = 75;
    mitigation = "Isolate pressure zone and dispatch mechanical crew to replace line segment.";
  } else if (descLower.includes("manhole") || descLower.includes("drain") || descLower.includes("sewer") || descLower.includes("hole")) {
    category = "Hazard";
    title = "Missing drainage cover hazard";
    tags = ["hazard", "safety", "sewer"];
    severity = 90;
    mitigation = "Immediate emergency barricading of opening, followed by heavy cover fabrication.";
  }

  const proximityRange = 0.0045;
  const densityCount = reports.filter(r => {
    return Math.abs(r.latitude - lat) < proximityRange && Math.abs(r.longitude - lng) < proximityRange;
  }).length;

  const priorityScore = Math.min(severity + (densityCount * 10), 100);
  let priority = "Low";
  if (priorityScore >= 80) priority = "Critical";
  else if (priorityScore >= 60) priority = "High";
  else if (priorityScore >= 40) priority = "Medium";

  let image_url = null;
  if (imageFile && imageFile instanceof File) {
    image_url = URL.createObjectURL(imageFile);
  }

  const newReport = {
    id: Date.now(),
    title: title,
    description: description,
    category: category,
    status: "Open",
    priority: priority,
    priority_score: priorityScore,
    latitude: lat,
    longitude: lng,
    address: address,
    image_url: image_url,
    created_at: new Date().toISOString(),
    ai_analysis: {
      extracted_tags: tags,
      mitigation_steps: mitigation,
      ai_severity_base: severity,
      density_cluster_count: densityCount,
      engine_source: "Gemini AI Engine (Mock Fallback)"
    }
  };

  reports.push(newReport);
  localStorage.setItem('geosense_mock_reports', JSON.stringify(reports));
  return newReport;
}

export function getMockSummary() {
  const reports = getMockReports();
  const total = reports.length;
  if (total === 0) {
    return { total: 0, active: 0, high_urgency: 0, resolved_ratio: 0 };
  }

  const active = reports.filter(r => r.status === "Open" || r.status === "In Progress").length;
  const high_urgency = reports.filter(r => (r.priority === "High" || r.priority === "Critical") && r.status !== "Resolved").length;
  const resolved = reports.filter(r => r.status === "Resolved").length;
  const resolved_ratio = Math.round((resolved / total) * 100);

  return {
    total,
    active,
    high_urgency,
    resolved_ratio
  };
}

export function getMockCategories() {
  const reports = getMockReports();
  const catCounts = {};
  reports.forEach(r => {
    catCounts[r.category] = (catCounts[r.category] || 0) + 1;
  });

  return Object.keys(catCounts).map(catName => ({
    name: catName,
    value: catCounts[catName]
  }));
}

export function getMockTrends() {
  const reports = getMockReports();
  
  const trendsMap = {};
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const label = `${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}`;
    trendsMap[label] = 0;
  }

  reports.forEach(r => {
    const d = new Date(r.created_at);
    const label = `${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}`;
    if (label in trendsMap) {
      trendsMap[label] += 1;
    }
  });

  return Object.keys(trendsMap).map(date => ({
    date,
    incidents: trendsMap[date]
  }));
}

export function getMockChatResponse(message, history) {
  const msgLower = message.toLowerCase();
  const summary = getMockSummary();
  const reports = getMockReports();

  if (msgLower.includes("summary") || msgLower.includes("status") || msgLower.includes("total")) {
    return {
      response: `GeoSense Operations Summary: Currently, we are tracking ${summary.total} total reports in the district. There are ${summary.active} active incidents requiring mitigation, including ${summary.high_urgency} classified as high-urgency (High/Critical). Our current resolution ratio stands at ${summary.resolved_ratio}%.`,
      source: "Gemini AI Engine (Mock Fallback)"
    };
  }

  if (msgLower.includes("critical") || msgLower.includes("hazard") || msgLower.includes("safety")) {
    const criticalReports = reports.filter(r => r.priority === "Critical" || r.priority === "High");
    if (criticalReports.length === 0) {
      return {
        response: "There are currently no active Critical or High priority incidents in the district registry.",
        source: "Gemini AI Engine (Mock Fallback)"
      };
    }
    const list = criticalReports.map(r => `• **${r.title}** (${r.category}) - Status: ${r.status}. Mitigation Plan: "${r.ai_analysis?.mitigation_steps || 'None'}"`).join("\n");
    return {
      response: `I've found ${criticalReports.length} high-urgency incidents:\n\n${list}\n\nField teams are dispatched or scheduled for immediate response on these sites.`,
      source: "Gemini AI Engine (Mock Fallback)"
    };
  }

  if (msgLower.includes("utility") || msgLower.includes("utilities") || msgLower.includes("water") || msgLower.includes("light")) {
    const utils = reports.filter(r => r.category === "Utilities");
    if (utils.length === 0) {
      return {
        response: "No active utility service incidents (water, electricity, street lighting) registered.",
        source: "Gemini AI Engine (Mock Fallback)"
      };
    }
    const list = utils.map(r => `• **${r.title}** at *${r.address || 'unspecified'}.* Status: ${r.status}`).join("\n");
    return {
      response: `Active municipal utility service issues:\n\n${list}`,
      source: "Gemini AI Engine (Mock Fallback)"
    };
  }

  if (msgLower.includes("waste") || msgLower.includes("garbage")) {
    const waste = reports.filter(r => r.category === "Waste Management");
    if (waste.length === 0) {
      return {
        response: "No waste management incidents found in the system.",
        source: "Gemini AI Engine (Mock Fallback)"
      };
    }
    const list = waste.map(r => `• **${r.title}** at *${r.address || 'unspecified'}.* Status: ${r.status}`).join("\n");
    return {
      response: `Active sanitation/waste issues reported:\n\n${list}`,
      source: "Gemini AI Engine (Mock Fallback)"
    };
  }

  return {
    response: `I am your GeoSense AI Operations Copilot running in Demo Mode. I can help analyze your reported incidents.
Here's a snapshot of active queues:
- **Active Incidents**: ${summary.active}
- **Resolution Ratio**: ${summary.resolved_ratio}%
- **District coordinates center**: Vijayawada area (16.50° N, 80.64° E)

You can ask me to "Summarize system status", "List critical safety hazards", or ask about specific categories like "utilities" and "waste management".`,
    source: "Gemini AI Engine (Mock Fallback)"
  };
}
