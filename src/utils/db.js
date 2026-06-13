const DEFAULT_APPLICATIONS = [
  {
    id: "CF-849201",
    applicantName: "Rahul Sharma",
    applicantEmail: "rahul@gmail.com",
    certificateType: "Income Certificate",
    dateSubmitted: "2026-06-08",
    status: "Approved",
    remarks: "Verified against IT Return document.",
    documents: ["income_declaration.pdf", "ration_card.pdf"],
    timeline: [
      { step: "Submitted", date: "2026-06-08 09:12 AM", completed: true },
      { step: "Verification Pending", date: "2026-06-08 02:30 PM", completed: true },
      { step: "Under Review", date: "2026-06-09 10:15 AM", completed: true },
      { step: "Issued", date: "2026-06-10 04:45 PM", completed: true }
    ]
  },
  {
    id: "CF-104928",
    applicantName: "Priya Patel",
    applicantEmail: "priya@yahoo.com",
    certificateType: "Caste Certificate",
    dateSubmitted: "2026-06-10",
    status: "Pending",
    remarks: "",
    documents: ["community_declaration.pdf", "school_certificate.pdf"],
    timeline: [
      { step: "Submitted", date: "2026-06-10 11:30 AM", completed: true },
      { step: "Verification Pending", date: "2026-06-11 09:00 AM", completed: true },
      { step: "Under Review", date: "", completed: false },
      { step: "Issued", date: "", completed: false }
    ]
  },
  {
    id: "CF-305829",
    applicantName: "Arjun Verma",
    applicantEmail: "arjun@gmail.com",
    certificateType: "Residence Certificate",
    dateSubmitted: "2026-06-11",
    status: "Pending",
    remarks: "",
    documents: ["electricity_bill.pdf", "aadhaar_card.pdf"],
    timeline: [
      { step: "Submitted", date: "2026-06-11 03:15 PM", completed: true },
      { step: "Verification Pending", date: "", completed: false },
      { step: "Under Review", date: "", completed: false },
      { step: "Issued", date: "", completed: false }
    ]
  },
  {
    id: "CF-720194",
    applicantName: "Meera Nair",
    applicantEmail: "meera@gmail.com",
    certificateType: "Birth Certificate",
    dateSubmitted: "2026-06-05",
    status: "Approved",
    remarks: "Hospital birth records confirmed.",
    documents: ["hospital_discharge.pdf", "parents_id.pdf"],
    timeline: [
      { step: "Submitted", date: "2026-06-05 10:00 AM", completed: true },
      { step: "Verification Pending", date: "2026-06-05 04:15 PM", completed: true },
      { step: "Under Review", date: "2026-06-06 11:00 AM", completed: true },
      { step: "Issued", date: "2026-06-07 02:30 PM", completed: true }
    ]
  },
  {
    id: "CF-409281",
    applicantName: "Amit Kumar",
    applicantEmail: "amit@gmail.com",
    certificateType: "Income Certificate",
    dateSubmitted: "2026-06-07",
    status: "Approved",
    remarks: "Verified with payslip.",
    documents: ["payslip.pdf", "rental_agreement.pdf"],
    timeline: [
      { step: "Submitted", date: "2026-06-07 08:30 AM", completed: true },
      { step: "Verification Pending", date: "2026-06-07 01:00 PM", completed: true },
      { step: "Under Review", date: "2026-06-08 09:30 AM", completed: true },
      { step: "Issued", date: "2026-06-09 11:15 AM", completed: true }
    ]
  },
  {
    id: "CF-582910",
    applicantName: "Kriti Sen",
    applicantEmail: "kriti@gmail.com",
    certificateType: "Caste Certificate",
    dateSubmitted: "2026-06-09",
    status: "Rejected",
    remarks: "Caste declaration doesn't match government registrar.",
    documents: ["declaration.pdf"],
    timeline: [
      { step: "Submitted", date: "2026-06-09 10:20 AM", completed: true },
      { step: "Verification Pending", date: "", completed: false },
      { step: "Under Review", date: "", completed: false },
      { step: "Issued", date: "", completed: false }
    ]
  },
  {
    id: "CF-629104",
    applicantName: "Vijay Prasad",
    applicantEmail: "vijay@gmail.com",
    certificateType: "Residence Certificate",
    dateSubmitted: "2026-06-12",
    status: "Pending",
    remarks: "",
    documents: ["utility_bill.pdf", "aadhaar.pdf"],
    timeline: [
      { step: "Submitted", date: "2026-06-12 11:45 AM", completed: true },
      { step: "Verification Pending", date: "", completed: false },
      { step: "Under Review", date: "", completed: false },
      { step: "Issued", date: "", completed: false }
    ]
  },
  {
    id: "CF-920194",
    applicantName: "Sonal Patil",
    applicantEmail: "sonal@gmail.com",
    certificateType: "Birth Certificate",
    dateSubmitted: "2026-06-10",
    status: "Approved",
    remarks: "Verified with hospital record.",
    documents: ["discharge_summary.pdf"],
    timeline: [
      { step: "Submitted", date: "2026-06-10 09:00 AM", completed: true },
      { step: "Verification Pending", date: "2026-06-10 03:00 PM", completed: true },
      { step: "Under Review", date: "2026-06-11 10:00 AM", completed: true },
      { step: "Issued", date: "2026-06-11 04:30 PM", completed: true }
    ]
  },
  {
    id: "CF-119208",
    applicantName: "Rohan Gupta",
    applicantEmail: "rohan@gmail.com",
    certificateType: "Income Certificate",
    dateSubmitted: "2026-06-12",
    status: "Pending",
    remarks: "",
    documents: ["tax_returns.pdf"],
    timeline: [
      { step: "Submitted", date: "2026-06-12 04:10 PM", completed: true },
      { step: "Verification Pending", date: "", completed: false },
      { step: "Under Review", date: "", completed: false },
      { step: "Issued", date: "", completed: false }
    ]
  },
  {
    id: "CF-228391",
    applicantName: "Swati Mishra",
    applicantEmail: "swati@gmail.com",
    certificateType: "Caste Certificate",
    dateSubmitted: "2026-06-11",
    status: "Approved",
    remarks: "Verified caste registry.",
    documents: ["community_cert.pdf"],
    timeline: [
      { step: "Submitted", date: "2026-06-11 02:25 PM", completed: true },
      { step: "Verification Pending", date: "2026-06-11 05:00 PM", completed: true },
      { step: "Under Review", date: "2026-06-12 11:00 AM", completed: true },
      { step: "Issued", date: "2026-06-12 03:45 PM", completed: true }
    ]
  },
  {
    id: "CF-392018",
    applicantName: "Karthik Raja",
    applicantEmail: "karthik@gmail.com",
    certificateType: "Residence Certificate",
    dateSubmitted: "2026-06-08",
    status: "Approved",
    remarks: "Verified property papers.",
    documents: ["property_deed.pdf"],
    timeline: [
      { step: "Submitted", date: "2026-06-08 11:10 AM", completed: true },
      { step: "Verification Pending", date: "2026-06-08 04:00 PM", completed: true },
      { step: "Under Review", date: "2026-06-09 11:00 AM", completed: true },
      { step: "Issued", date: "2026-06-09 05:00 PM", completed: true }
    ]
  },
  {
    id: "CF-490281",
    applicantName: "Divya Teja",
    applicantEmail: "divya@gmail.com",
    certificateType: "Birth Certificate",
    dateSubmitted: "2026-06-06",
    status: "Approved",
    remarks: "Verified birth register.",
    documents: ["birth_log.pdf"],
    timeline: [
      { step: "Submitted", date: "2026-06-06 08:00 AM", completed: true },
      { step: "Verification Pending", date: "2026-06-06 12:00 PM", completed: true },
      { step: "Under Review", date: "2026-06-07 09:30 AM", completed: true },
      { step: "Issued", date: "2026-06-07 03:00 PM", completed: true }
    ]
  }
];

export async function initializeDB() {
  try {
    const res = await fetch('/database.csv');
    if (!res.ok) {
      console.warn("Could not fetch database.csv, using local storage cache.");
      return;
    }
    const csvText = await res.text();
    
    // Skip if CSV raw text matches cached version and we have records
    const cachedCSV = localStorage.getItem('certiflow_csv_raw');
    if (cachedCSV === csvText && localStorage.getItem('certiflow_applications')) {
      return;
    }

    const lines = csvText.split('\n');
    if (lines.length <= 1) return;

    // TSV Header detection
    const headers = lines[0].trim().split('\t').map(h => h.trim());
    const idIdx = headers.indexOf('id');
    const nameIdx = headers.indexOf('applicantName');
    const emailIdx = headers.indexOf('applicantEmail');
    const typeIdx = headers.indexOf('certificateType');
    const dateIdx = headers.indexOf('dateSubmitted');
    const statusIdx = headers.indexOf('status');
    const remarksIdx = headers.indexOf('remarks');
    const placeIdx = headers.indexOf('place');
    const docsIdx = headers.indexOf('documents');

    const applications = [];

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      const cols = line.split('\t');
      if (cols.length < headers.length) continue;

      const id = cols[idIdx] ? cols[idIdx].trim() : '';
      const applicantName = cols[nameIdx] ? cols[nameIdx].trim() : '';
      const applicantEmail = cols[emailIdx] ? cols[emailIdx].trim() : '';
      const certificateType = cols[typeIdx] ? cols[typeIdx].trim() : '';
      const rawDate = cols[dateIdx] ? cols[dateIdx].trim() : '';
      const status = cols[statusIdx] ? cols[statusIdx].trim() : 'Pending';
      const remarks = cols[remarksIdx] ? cols[remarksIdx].trim() : '';
      const place = cols[placeIdx] ? cols[placeIdx].trim() : '';
      const rawDocs = cols[docsIdx] ? cols[docsIdx].trim() : '';

      // Date normalization: convert DD-MM-YYYY to YYYY-MM-DD
      let cleanDate = rawDate;
      const dateParts = rawDate.split('-');
      if (dateParts.length === 3) {
        if (dateParts[2].length === 4) {
          cleanDate = `${dateParts[2]}-${dateParts[1]}-${dateParts[0]}`;
        }
      }

      const documents = rawDocs ? rawDocs.split(',').map(d => d.trim()) : ['uploaded_proof.pdf'];

      const timeline = [
        { step: "Submitted", date: `${cleanDate} 09:00 AM`, completed: true },
        { step: "Verification Pending", date: "", completed: false },
        { step: "Under Review", date: "", completed: false },
        { step: "Issued", date: "", completed: false }
      ];

      if (status === 'Approved') {
        timeline[1].completed = true;
        timeline[1].date = `${cleanDate} 11:30 AM`;
        timeline[2].completed = true;
        timeline[2].date = `${cleanDate} 02:00 PM`;
        timeline[3].completed = true;
        timeline[3].date = `${cleanDate} 04:30 PM`;
      } else if (status === 'Under Review') {
        timeline[1].completed = true;
        timeline[1].date = `${cleanDate} 11:30 AM`;
        timeline[2].completed = true;
        timeline[2].date = `${cleanDate} 02:00 PM`;
      } else if (status === 'Rejected') {
        timeline[1].completed = false;
        timeline[2].completed = false;
        timeline[3].completed = false;
      }

      applications.push({
        id,
        applicantName,
        applicantEmail,
        certificateType,
        dateSubmitted: cleanDate,
        status,
        remarks,
        place,
        documents,
        timeline
      });
    }

    localStorage.setItem('certiflow_applications', JSON.stringify(applications));
    localStorage.setItem('certiflow_csv_raw', csvText);
    console.log(`Loaded ${applications.length} applications dynamically from database.csv`);
  } catch (err) {
    console.error("Error initializing DB from CSV:", err);
  }
}

export function getApplications() {
  if (!localStorage.getItem('certiflow_applications')) {
    localStorage.setItem('certiflow_applications', JSON.stringify(DEFAULT_APPLICATIONS));
  }
  return JSON.parse(localStorage.getItem('certiflow_applications'));
}

export function saveApplications(apps) {
  localStorage.setItem('certiflow_applications', JSON.stringify(apps));
}

export function getApplicationsByUser(email) {
  return getApplications().filter(app => app.applicantEmail.toLowerCase() === email.toLowerCase());
}

export function addApplication(email, name, certType, docs = ["uploaded_proof.pdf"], place = "Unknown") {
  const apps = getApplications();
  const id = "CF-" + Math.floor(100000 + Math.random() * 900000);
  const now = new Date();
  const dateStr = now.toISOString().split('T')[0];
  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  
  const newApp = {
    id,
    applicantName: name || "Anonymous Citizen",
    applicantEmail: email,
    certificateType: certType,
    dateSubmitted: dateStr,
    status: "Pending",
    remarks: "",
    place: place,
    documents: docs,
    timeline: [
      { step: "Submitted", date: `${dateStr} ${timeStr}`, completed: true },
      { step: "Verification Pending", date: "", completed: false },
      { step: "Under Review", date: "", completed: false },
      { step: "Issued", date: "", completed: false }
    ]
  };

  apps.push(newApp);
  saveApplications(apps);
  return newApp;
}

export function updateApplicationStatus(id, status, remarks) {
  const apps = getApplications();
  const index = apps.findIndex(app => app.id === id);
  if (index !== -1) {
    apps[index].status = status;
    apps[index].remarks = remarks || "";
    
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const fullDate = `${dateStr} ${timeStr}`;

    // Update timelines dynamically
    if (status === 'Approved') {
      apps[index].timeline[1].completed = true;
      if (!apps[index].timeline[1].date) apps[index].timeline[1].date = fullDate;
      apps[index].timeline[2].completed = true;
      if (!apps[index].timeline[2].date) apps[index].timeline[2].date = fullDate;
      apps[index].timeline[3].completed = true;
      apps[index].timeline[3].date = fullDate;
    } else if (status === 'Rejected') {
      apps[index].timeline[1].completed = false;
      apps[index].timeline[2].completed = false;
      apps[index].timeline[3].completed = false;
    } else if (status === 'Under Review') {
      apps[index].timeline[1].completed = true;
      if (!apps[index].timeline[1].date) apps[index].timeline[1].date = fullDate;
      apps[index].timeline[2].completed = true;
      apps[index].timeline[2].date = fullDate;
      apps[index].timeline[3].completed = false;
    }
    
    saveApplications(apps);
  }
}
