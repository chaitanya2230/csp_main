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
  }
];

export function initializeDB() {
  if (!localStorage.getItem('certiflow_applications')) {
    localStorage.setItem('certiflow_applications', JSON.stringify(DEFAULT_APPLICATIONS));
  }
}

export function getApplications() {
  initializeDB();
  return JSON.parse(localStorage.getItem('certiflow_applications'));
}

export function saveApplications(apps) {
  localStorage.setItem('certiflow_applications', JSON.stringify(apps));
}

export function getApplicationsByUser(email) {
  return getApplications().filter(app => app.applicantEmail.toLowerCase() === email.toLowerCase());
}

export function addApplication(email, name, certType, docs = ["uploaded_proof.pdf"]) {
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
