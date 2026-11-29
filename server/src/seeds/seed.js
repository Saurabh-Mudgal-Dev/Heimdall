const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Department = require('../models/Department');
const User = require('../models/User');
const Case = require('../models/Case');
const Evidence = require('../models/Evidence');
const ChainOfCustody = require('../models/ChainOfCustody');
const ForensicReport = require('../models/ForensicReport');
const WarrantRequest = require('../models/WarrantRequest');
const ChatMessage = require('../models/ChatMessage');
const {
  generateSHA256,
  generateMD5,
  generateFileSize,
  getMimeType,
  generateContent,
} = require('../utils/hashUtils');

const MODELS = [
  Department,
  User,
  Case,
  Evidence,
  ChainOfCustody,
  ForensicReport,
  WarrantRequest,
  ChatMessage,
];

const year = new Date().getFullYear();
const pad = (n) => String(n).padStart(4, '0');
const daysFromNow = (days) => new Date(Date.now() + days * 24 * 60 * 60 * 1000);

const seed = async () => {
  await connectDB();

  for (const model of MODELS) {
    await model.deleteMany({});
  }
  console.log('[Heimdall] Collections cleared');

  const [cyber, homicide, forensics] = await Department.create([
    {
      name: 'Cybercrime Division',
      code: 'CYBER',
      description: 'Digital forensics and online fraud investigations',
    },
    {
      name: 'Homicide Division',
      code: 'HOMICIDE',
      description: 'Violent crime and death investigations',
    },
    {
      name: 'Forensics Lab',
      code: 'FORENSICS',
      description: 'Evidence analysis, verification and reporting',
    },
  ]);

  const [admin, inv1, inv2, prosecutor, analyst1, analyst2] = await User.create([
    {
      name: 'Sarah Chen',
      email: 'admin@heimdall.gov',
      password: 'admin123',
      role: 'super_admin',
      department: cyber._id,
      badgeNumber: 'SA-001',
      clearanceLevel: 5,
    },
    {
      name: 'Agent Smith',
      email: 'inv1@heimdall.gov',
      password: 'password123',
      role: 'investigator',
      department: cyber._id,
      badgeNumber: 'INV-2026-001',
      clearanceLevel: 3,
    },
    {
      name: 'Detective Reyes',
      email: 'inv2@heimdall.gov',
      password: 'password123',
      role: 'investigator',
      department: homicide._id,
      badgeNumber: 'INV-2026-002',
      clearanceLevel: 3,
    },
    {
      name: 'ADA Morgan',
      email: 'pros@heimdall.gov',
      password: 'password123',
      role: 'prosecutor',
      department: cyber._id,
      badgeNumber: 'PROS-2026-001',
      clearanceLevel: 4,
    },
    {
      name: 'Dr. Ellis',
      email: 'analyst1@heimdall.gov',
      password: 'password123',
      role: 'forensic_analyst',
      department: forensics._id,
      badgeNumber: 'ANA-2026-001',
      clearanceLevel: 4,
    },
    {
      name: 'T. Okafor',
      email: 'analyst2@heimdall.gov',
      password: 'password123',
      role: 'forensic_analyst',
      department: forensics._id,
      badgeNumber: 'ANA-2026-002',
      clearanceLevel: 3,
    },
  ]);

  await Department.findByIdAndUpdate(cyber._id, { head: admin._id });
  await Department.findByIdAndUpdate(homicide._id, { head: inv2._id });
  await Department.findByIdAndUpdate(forensics._id, { head: analyst1._id });

  const cases = await Case.create([
    {
      caseNumber: `CASE-${year}-0001`,
      title: 'Operation Phantom Ledger',
      description: 'Coordinated credential theft targeting regional banks.',
      status: 'under_investigation',
      priority: 'critical',
      category: 'cybercrime',
      assignedInvestigators: [inv1._id],
      assignedProsecutor: prosecutor._id,
      department: cyber._id,
      createdBy: inv1._id,
      notes: 'Phishing infrastructure traced to a shared hosting provider.',
    },
    {
      caseNumber: `CASE-${year}-0002`,
      title: 'Riverside Homicide',
      description: 'Unattended death near the Riverside warehouse district.',
      status: 'pending_review',
      priority: 'high',
      category: 'homicide',
      assignedInvestigators: [inv2._id],
      assignedProsecutor: prosecutor._id,
      department: homicide._id,
      createdBy: inv2._id,
      notes: 'Awaiting forensic confirmation of the timeline.',
    },
    {
      caseNumber: `CASE-${year}-0003`,
      title: 'Narcotics Supply Chain',
      description: 'Distribution network moving product through port storage.',
      status: 'open',
      priority: 'high',
      category: 'narcotics',
      assignedInvestigators: [inv1._id, inv2._id],
      department: cyber._id,
      createdBy: inv1._id,
    },
    {
      caseNumber: `CASE-${year}-0004`,
      title: 'Corporate Embezzlement',
      description: 'Payroll diversion across three shell companies.',
      status: 'closed',
      priority: 'medium',
      category: 'fraud',
      assignedInvestigators: [inv1._id],
      assignedProsecutor: prosecutor._id,
      department: cyber._id,
      createdBy: inv1._id,
      closedAt: daysFromNow(-12),
      notes: 'Defendant pled out; restitution order issued.',
    },
    {
      caseNumber: `CASE-${year}-0005`,
      title: 'Museum Art Theft',
      description: 'Two paintings removed during an overnight break-in.',
      status: 'archived',
      priority: 'low',
      category: 'theft',
      assignedInvestigators: [inv2._id],
      department: homicide._id,
      createdBy: inv2._id,
      notes: 'Recovered by insurer; file archived.',
    },
  ]);

  const evidenceSeeds = [
    {
      caseIndex: 0,
      type: 'article',
      title: 'Suspect Communication Logs',
      description: 'Extracted chat logs from the suspect device.',
      source: 'manual_upload',
      status: 'verified',
      confidence: 0.93,
      tags: ['communication', 'suspect-a', 'encrypted'],
      metadata: { deviceId: 'DEV-X100', extractionTool: 'Cellebrite' },
    },
    {
      caseIndex: 0,
      type: 'document',
      title: 'Phishing Kit Source',
      description: 'Archive of the cloned bank login page.',
      source: 'web_ingest',
      status: 'under_review',
      tags: ['phishing', 'web'],
    },
    {
      caseIndex: 0,
      type: 'image',
      title: 'ATM Camera Still',
      description: 'Frame captured during the cash-out attempt.',
      source: 'case_import',
      status: 'ingested',
      tags: ['cctv'],
    },
    {
      caseIndex: 1,
      type: 'document',
      title: 'Witness Statement Scan',
      description: 'Signed statement from the warehouse foreman.',
      source: 'manual_upload',
      status: 'verified',
      confidence: 0.88,
      tags: ['statement'],
    },
    {
      caseIndex: 1,
      type: 'video',
      title: 'Warehouse Gate Footage',
      description: 'Two hours of entry/exit footage from the north gate.',
      source: 'bulk_ingest',
      status: 'under_review',
      tags: ['cctv', 'timeline'],
    },
    {
      caseIndex: 2,
      type: 'text',
      title: 'Intercepted Shipping Manifest',
      description: 'Manifest listing refrigerated containers.',
      source: 'api_intake',
      status: 'ingested',
      tags: ['shipping'],
    },
    {
      caseIndex: 2,
      type: 'binary',
      title: 'Encrypted USB Image',
      description: 'Bit-for-bit image of the seized USB drive.',
      source: 'manual_upload',
      status: 'flagged',
      tags: ['encrypted', 'usb'],
    },
    {
      caseIndex: 3,
      type: 'document',
      title: 'Payroll Ledger Export',
      description: 'Quarterly payroll export showing duplicate payees.',
      source: 'manual_upload',
      status: 'verified',
      confidence: 0.97,
      tags: ['finance', 'payroll'],
    },
    {
      caseIndex: 3,
      type: 'article',
      title: 'Shell Company Registry Extract',
      description: 'Registry filings for three related entities.',
      source: 'web_ingest',
      status: 'verified',
      confidence: 0.82,
      tags: ['registry'],
    },
    {
      caseIndex: 4,
      type: 'image',
      title: 'Gallery Security Photo',
      description: 'Still of the display case before the break-in.',
      source: 'case_import',
      status: 'rejected',
      tags: ['archive'],
    },
  ];

  const evidenceDocs = await Evidence.create(
    evidenceSeeds.map((item, index) => {
      const parentCase = cases[item.caseIndex];
      const evidenceId = `EV-${7001 + index}`;

      return {
        evidenceId,
        type: item.type,
        title: item.title,
        description: item.description,
        source: item.source,
        case: parentCase._id,
        sha256Hash: generateSHA256(`${item.title}${parentCase.caseNumber}`),
        md5Hash: generateMD5(`${item.title}${parentCase.caseNumber}`),
        fileSize: generateFileSize(),
        mimeType: getMimeType(item.type),
        status: item.status,
        confidence: item.confidence || null,
        tags: item.tags,
        addedBy: item.caseIndex % 2 === 0 ? inv1._id : inv2._id,
        content: generateContent(),
        metadata: item.metadata || {},
      };
    })
  );

  for (const [index, parentCase] of cases.entries()) {
    const linked = evidenceDocs
      .filter((_, i) => evidenceSeeds[i].caseIndex === index)
      .map((ev) => ev._id);
    await Case.findByIdAndUpdate(parentCase._id, { evidence: linked });
  }

  await ChainOfCustody.create(
    evidenceDocs.map((ev) => {
      const entries = [
        {
          action: 'ingested',
          performedBy: ev.addedBy,
          notes: 'Evidence ingested into the system',
          department: cyber._id,
        },
      ];

      if (['verified', 'flagged', 'rejected'].includes(ev.status)) {
        entries.push({
          action: 'analyzed',
          performedBy: analyst1._id,
          notes: 'Integrity analysis completed',
          department: forensics._id,
        });
      }

      return {
        evidence: ev._id,
        entries,
        currentHolder: ev.status === 'verified' ? analyst1._id : ev.addedBy,
        isSealed: ev.status === 'verified',
      };
    })
  );

  const reports = await ForensicReport.create([
    {
      reportId: `FR-${year}-0001`,
      evidence: evidenceDocs[0]._id,
      case: cases[0]._id,
      analyst: analyst1._id,
      findings:
        'Message timestamps place the suspect at the staging server twelve hours before the transfers.',
      methodology: 'Timeline reconstruction, hash comparison',
      conclusion: 'genuine',
      confidence: 0.91,
      anomalies: [
        { description: 'Two messages missing sequence numbers', severity: 'low' },
      ],
      status: 'approved',
      reviewedBy: prosecutor._id,
      reviewNotes: 'Accepted for the charging package.',
    },
    {
      reportId: `FR-${year}-0002`,
      evidence: evidenceDocs[3]._id,
      case: cases[1]._id,
      analyst: analyst1._id,
      findings:
        'Statement signature and date appear consistent with the witness account.',
      methodology: 'Signature analysis, metadata extraction',
      conclusion: 'genuine',
      confidence: 0.76,
      anomalies: [],
      status: 'submitted',
    },
    {
      reportId: `FR-${year}-0003`,
      evidence: evidenceDocs[6]._id,
      case: cases[2]._id,
      analyst: analyst2._id,
      findings:
        'Container seal image was edited after the manifest was filed.',
      methodology: 'EXIF analysis, pixel comparison',
      conclusion: 'tampered',
      confidence: 0.87,
      anomalies: [
        { description: 'EXIF data stripped from the original', severity: 'medium' },
        { description: 'Creation date predates the file system record', severity: 'high' },
      ],
      status: 'submitted',
    },
  ]);

  await WarrantRequest.create([
    {
      requestId: `WR-${year}-0001`,
      case: cases[0]._id,
      requestedBy: inv1._id,
      type: 'search',
      justification:
        'Need to search the suspect residence for additional devices used in the phishing campaign.',
      targetDescription: 'Residence at 42 Beacon Street, apartment 3B',
      status: 'approved',
      reviewedBy: prosecutor._id,
      reviewNotes: 'Probable cause established by the communication logs.',
      urgency: 'urgent',
      validUntil: daysFromNow(21),
    },
    {
      requestId: `WR-${year}-0002`,
      case: cases[1]._id,
      requestedBy: inv2._id,
      type: 'surveillance',
      justification:
        'Repeated movements at the warehouse suggest ongoing evidence tampering.',
      targetDescription: 'Riverside warehouse loading bay',
      status: 'pending',
      urgency: 'routine',
    },
    {
      requestId: `WR-${year}-0003`,
      case: cases[2]._id,
      requestedBy: inv1._id,
      type: 'subpoena',
      justification:
        'Shipping records are needed to establish the route used by the distribution network.',
      targetDescription: 'Port storage operator billing records',
      status: 'pending',
      urgency: 'emergency',
    },
  ]);

  await ChatMessage.create([
    {
      room: `case-${cases[0]._id}`,
      sender: inv1._id,
      message: 'Uploaded the phishing kit archive, ready for analysis.',
    },
    {
      room: `case-${cases[0]._id}`,
      sender: analyst1._id,
      message: 'Picked it up. Hashes match the copy from the host provider.',
    },
    {
      room: `case-${cases[0]._id}`,
      sender: prosecutor._id,
      message: 'Keep me posted on the warrant status.',
      type: 'alert',
    },
    {
      room: `dept-${cyber.code}`,
      sender: admin._id,
      message: 'Quarterly case review starts Monday.',
      type: 'system',
    },
    {
      room: `dept-${forensics.code}`,
      sender: analyst2._id,
      message: 'Seal image on EV-7010 is flagged for tampering.',
    },
  ]);

  console.log('[Heimdall] Seed complete');
  console.log(`  Departments   : 3`);
  console.log(`  Users         : 6`);
  console.log(`  Cases         : ${cases.length}`);
  console.log(`  Evidence      : ${evidenceDocs.length}`);
  console.log(`  Custody chains: ${evidenceDocs.length}`);
  console.log(`  Reports       : ${reports.length}`);
  console.log(`  Warrants      : 3`);
  console.log(`  Chat messages : 5`);
  console.log('  Login         : admin@heimdall.gov / admin123');
};

seed()
  .catch((err) => {
    console.error('[Heimdall] Seed failed:', err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
    process.exit(process.exitCode || 0);
  });
