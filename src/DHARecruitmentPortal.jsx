import { useState, useEffect, useRef } from "react";
import { FaUpload, FaFilePdf, FaTimes, FaFileAlt } from "react-icons/fa";
import dhaLogo from "./dha-logo.png";

const C = {
  cyan: "#00AADF",
  cyanDark: "#0088b8",
  cyanLight: "#e6f7fd",
  cyanGlow: "rgba(0,170,223,0.15)",
  navy: "#0d1b2a",
  navyLight: "#1a2f45",
  offWhite: "#f7fafc",
  gray: "#64748b",
  grayLight: "#e2e8f0",
  grayUltra: "#f1f5f9",
  text: "#0d1b2a",
  textMuted: "#64748b",
  danger: "#e53e3e",
  success: "#38a169",
  successLight: "#f0fff4",
};

const levelMeta = {
  senior: { bg: "#e6f7fd", color: "#0088b8", border: "#00AADF" },
  mid: { bg: "#f0fff4", color: "#276749", border: "#38a169" },
  entry: { bg: "#fffaf0", color: "#9c4221", border: "#dd6b20" },
};

const JOBS = [
  {
    id: 1,
    title: "Project County Support Officer",
    department: "Digital Health Systems Support",
    ref: "DHA/DPS/022",
    grade: "DUH 6",
    level: "mid",
    levelLabel: "Mid-Level",
    vacancies: 47,
    salary: "Competitive Package",
    closing: "To Be Confirmed",
    closingSoon: false,
    location: "Digital Health Agency/County",
    type: "2-Year Contract (Renewable)",
    duties: [
      "Provide day-to-day technical and operational support to health care workers in health facilities for DHA digital health systems (Provider portal and HMIS).",
      "Supporting SHA registration and related workflows.",
      "Conduct review meetings with the CHRIO and ICT Officers.",
      "Conduct user on job training, mentorships, and refresher sessions for health workers at facility level.",
      "Conduct supportive supervision of the health facilities.",
      "Support data quality, system adoption, and appropriate use of digital health systems.",
      "Liaise with County and Sub-County Health Information Officers and ICT on digital health system issues.",
      "Monitor system usage and prepare routine support and activity reports.",
      "Escalate complex system issues to DHA central technical teams and follow up on resolution.",
      "Collaborate with the hospital staff to ensure proper integration of software applications with existing hospital systems as required.",
      "Deliver training and user support sessions for hospital staff and relevant stakeholders on HMIS systems and applications.",
      "Monitor software systems for potential security vulnerabilities and take appropriate actions to mitigate identified risks.",
      "Any other duties that may be assigned from time to time.",
    ],
    requirements: [
      "Bachelor's degree in any of the following disciplines: Information Communication Technology, Health Records and Information Management, Health Informatics, Health Information Systems or equivalent from a recognized institution.",
      "3-5 years of relevant working experience.",
      "Membership to the relevant professional body is an added advantage.",
      "Core competencies include excellent skills in planning, organizational, leadership, interpersonal, communication, negotiation and stakeholder engagement skills.",
      "Experience working with health information systems or facility-level digital systems is an added advantage.",
      "Must satisfy Chapter Six of the Constitution of Kenya.",
    ],
  },
  {
    id: 2,
    title: "Project County Assistant Support Officer",
    department: "Digital Health Systems Support",
    ref: "DHA/DPS/023",
    grade: "DUH 7",
    level: "entry",
    levelLabel: "Entry-Level",
    vacancies: 23,
    salary: "Competitive Package",
    closing: "To Be Confirmed",
    closingSoon: false,
    location: "Digital Health Agency/County/Facilities",
    type: "2-Year Contract (Renewable)",
    duties: [
      "Assist on day-to-day technical and operational support to health care workers in health facilities for DHA digital health systems (Provider portal and HMIS).",
      "Undertaking SHA registration and related workflows.",
      "Supporting the preparation of review meetings with the CHRIO and ICT Officers.",
      "Conduct user on job training, mentorships, and refresher sessions for health workers at facility level.",
      "Deliver training and user support sessions for hospital staff and relevant stakeholders on HMIS systems and applications.",
      "Assist the county support officer in conducting supportive supervision of the health facilities.",
      "Maintain data quality, system adoption, and appropriate use of digital health systems.",
      "Liaise with Sub-County Health Information Officers and ICT on digital health system issues.",
      "Monitor system usage and prepare routine support and activity reports.",
      "Escalate complex system issues to the county support officer, central technical teams and follow up on resolution.",
      "Collaborate with the staff to ensure proper integration of software applications with existing hospital systems as required.",
      "Conduct frequent systems surveillance and software systems to detect potential security vulnerabilities and take appropriate actions to mitigate identified risks.",
      "Creating and maintaining documentation, solutions and processes for the knowledge base.",
      "Preparing regular and ad hoc reports on technical support activities, issues resolved, incidents trends and providing insights to management for decision making.",
      "Any other duties that may be assigned from time to time.",
    ],
    requirements: [
      "Diploma in any of the following disciplines: Information Communication Technology, Health Records and Information Management, Health Informatics, Health Information Systems or equivalent from a recognized institution.",
      "3-5 years of relevant working experience.",
      "Membership to the relevant professional body is an added advantage.",
      "Core competencies include excellent skills in planning, organizational, leadership, interpersonal, communication, negotiation and stakeholder engagement skills.",
      "Experience working with health information systems or facility-level digital systems is an added advantage.",
      "Must satisfy Chapter Six of the Constitution of Kenya.",
    ],
  },
];

const COUNTIES = [
  "Mombasa", "Kwale", "Kilifi", "Tana River", "Lamu", "Taita-Taveta",
  "Garissa", "Wajir", "Mandera", "Marsabit", "Isiolo", "Meru",
  "Tharaka-Nithi", "Embu", "Kitui", "Machakos", "Makueni", "Nyandarua",
  "Nyeri", "Kirinyaga", "Murang'a", "Kiambu", "Turkana", "West Pokot",
  "Samburu", "Trans Nzoia", "Uasin Gishu", "Elgeyo-Marakwet", "Nandi",
  "Baringo", "Laikipia", "Nakuru", "Narok", "Kajiado", "Kericho",
  "Bomet", "Kakamega", "Vihiga", "Bungoma", "Busia", "Siaya",
  "Kisumu", "Homa Bay", "Migori", "Kisii", "Nyamira", "Nairobi",
];

const SUBCOUNTIES = {
  "Nairobi": ["Starehe", "Kamukunji", "Lang'ata", "Kibra", "Makadara", "Mathare", "Kasarani", "Roysambu", "Embakasi South", "Embakasi North", "Embakasi Central", "Embakasi West", "Embakasi East"],
  "Mombasa": ["Mvita", "Jomvu", "Kisauni", "Nyali", "Likoni", "Changamwe", "Port Reitz", "Mwatate", "Wundanyi"],
  "Kisumu": ["Kisumu East", "Kisumu West", "Kisumu Central", "Seme", "Nyando", "Muhoroni", "Nyakach"],
  "Nakuru": ["Nakuru East", "Nakuru West", "Naivasha", "Molo", "Kuresoi North", "Kuresoi South", "Rongai", "Subukia", "Gilgil", "Bahati"],
  "Uasin Gishu": ["Ainabkoi", "Kapseret", "Kesses", "Moiben", "Turbo", "Soy", "Ziwa"],
  "Kiambu": ["Kiambu", "Thika Town", "Ruiru", "Githunguri", "Juja", "Kabete", "Limuru", "Kikuyu", " Gatundu South", "Gatundu North", "Kiambaa"],
  "Machakos": ["Machakos Town", "Masinga", "Kangundo", "Matuu", "Yatta", "Kathiani", "Athi River", "Kalama"],
  "Kajiado": ["Kajiado Central", "Kajiado North", "Kajiado East", "Kajiado West", "Loitokitok", "Mashuuru"],
  "Nyeri": ["Nyeri Town", "Mukurwe-ini", "Mathira", "Othaya", "Kieni", "Tetu"],
  "Meru": ["Imenti South", "Imenti Central", "Imenti North", "Buuri", "Tigania West", "Tigania East", "Igembe South", "Igembe Central", "Igembe North"],
  "Kisii": ["Kisii Town", "Nyamira", "Keroka", "Masaba South", "Nyamira North", "Mosocho", "Bomachoge Chache", "Bomachoge Borabu"],
  "Kakamega": ["Kakamega Central", "Kakamega East", "Kakamega West", "Kakamega North", "Lurambi", "Mumias West", "Mumias East", "Matungu", "Kabras", "Navakholo", "Lugari", "Malava", "Shinyalu"],
  "Kilifi": ["Kilifi South", "Kilifi North", "Malindi", "Lamu West", "Lamu East", "Taveta", "Wundanyi", "Mwatate", "Kaloleni", "Rabai"],
  "Kwale": ["Kwale Town", "Msambweni", "Lungalunga", "Matuga", "Kinango"],
  "Garissa": ["Garissa Town", "Daadab", "Balambala", "Lagdera", "Dujis", "Fafi", "Ijara"],
  "Wajir": ["Wajir Town", "Wajir East", "Wajir West", "Wajir North", "Buna", "Tarbaj", " Eldas"],
  "Mandera": ["Mandera Town", "Mandera East", "Mandera West", "Banissa", "Lafey", "Kutulo"],
  "Marsabit": ["Marsabit Town", "Moyale", "Laisamis", "North Horr", "Saku"],
  "Isiolo": ["Isiolo Town", "Merti", "Isiolo North", "Isiolo South", "Garba Tulla"],
  "Tharaka-Nithi": ["Chuka", "Maara", "Igambang'ombe", "Tharaka", "Nkondi"],
  "Embu": ["Embu Town", "Manyatta", "Runyenjes", "Mbeere South", "Mbeere North"],
  "Kitui": ["Kitui Town", "Mwingi North", "Mwingi Central", "Mwingi West", "Kitui West", "Kitui Rural", "Kitui East", "Zombe-Mwitika"],
  "Makueni": ["Makueni Town", "Kaiti", "Mbooni", "Kilome", "Kibwezi West", "Kibwezi East"],
  "Nyandarua": ["Ol Kalou", "Ndaragwa", "Ol Joro-Orok", "Kinangop", "Kipipiri", "Mirangine"],
  "Laikipia": ["Laikipia East", "Laikipia West", "Laikipia North", "Nanyuki", "Rumuruti"],
  "Samburu": ["Samburu Central", "Samburu North", "Samburu East", "Mararal", "Wamba"],
  "Trans Nzoia": ["Kwanza", "Endebess", "Kiminini", "Saboti", "Kapenguria", "Sigor"],
  "West Pokot": ["Kapenguria", "Sigor", "Kacheliba", "Konoin", "Pokot South", "West Pokot"],
  "Elgeyo-Marakwet": ["Keiyo North", "Keiyo South", "Marakwet East", "Marakwet West"],
  "Nandi": ["Nandi Hills", "Emgwen", "Chesumei", "Kapsabet", "Aldai", "Mosop"],
  "Baringo": ["Baringo Central", "Baringo North", "Baringo South", "Koibatek", "Eldama Ravine", "Mogotio", "Tiaty"],
  "Kericho": ["Kericho Town", "Ainamoi", "Kipkelion East", "Kipkelion West", "Londiani", "Bureti", "Soin Sigowet"],
  "Bomet": ["Bomet Town", "Chepalungu", "Sotik", "Konoin", "Bomet East"],
  "Siaya": ["Siaya Town", "Ugenya", "Ugunja", "Alego Usonga", "Gem", "Bondo", "Rarieda"],
  "Homa Bay": ["Homa Bay Town", "Kasipul", "Kabondo NyALUO", "Karachuonyo", "Ndhiwa", "Rangwe", "Homa Bay West", "Mbita", "Suba South"],
  "Migori": ["Migori Town", "Rongo", "Awendo", "Suna West", "Suna East", "Kuria West", "Kuria East", "Nyatike"],
  "Nyamira": ["Nyamira Town", "Borabu", "Nyaribari Masaba", "Nyaribari Chache", "Kitutu Masaba"],
  "Vihiga": ["Vihiga Town", "Sabatia", "Luanda", "Emuhaya", "Hamisi"],
  "Bungoma": ["Bungoma Town", "Webuye West", "Webuye East", "Kimilili", "Bungoma West", "Bungoma North", "Bungoma East", "Bungoma South", "Sirisia", "Mwandama", "Tongaren"],
  "Busia": ["Busia Town", "Butula", "Funyula", "Nambale", "Matayos", "Luanda", "Bunyala"],
};

const ETHNIC_GROUPS = [
  "Kikuyu", "Luhya", "Kalenjin", "Luo", "Kamba", "Somali", "Kisii", "Mijikenda",
  "Meru", "Maasai", "Turkana", "Teso", "Embu", "Taita", "Samburu", "Kuria",
  "Borana", "Tharaka", "Mbeere", "Orma", "Suba", "Gabra", "Pokomo", "Rendile",
  "Bajuni", "Kenyan Arabs", "Swahili", "Kenyan Asians", "Burji", "Njemps",
  "Sakuye", "Taveta", "Dorobo", "Walwana", "Nubi", "Aweer", "Dasenach",
  "Makonde", "Wayyu", "Kenyan Europeans", "Konso", "Yaaku", "Ogiek", "Bukusu",
  "Maragoli", "Maragulu", "Munyyola", "Digo", "Chonyi", "Duruma", "Giriama",
  "Rabai", "Kambe", "Jibana", "Kauma", "Ribe", "Dahalo", "Boni", "El Molo",
  "Kipsigis", "Nandi", "Keiyo", "Marakwet", "Tugen", "Kaplel", "Terik", "Sabaot",
  "Cherangany", "Arror", "Endorois", "Sengwer", "Omo", "Watende", "Malakote",
  "Wardei", "Ajuran", "Garre", "Ogaden", "Wata", "Lembus", "Galjeel",
  "Sanye", "Murye", "Rendille", "Borama"
];

const EDUCATION_LEVELS = [
  "KCSE Certificate",
  "Diploma / Certificate",
  "Bachelors Degree",
  "Masters Degree",
  "Doctorate (PHD)"
];

const lblStyle = { fontSize: 12, fontWeight: 600, color: C.textMuted, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 6, display: "block" };

function Input({ label, field, type = "text", placeholder, readOnly, required = true, value, onChange, touched, error }) {
  return (
    <div>
      <label style={lblStyle}>
        {label} {required && <span className="required-star">*</span>}
      </label>
      <input
        className={`form-input ${touched && error ? 'error' : ''}`}
        type={type}
        value={value || ""}
        onChange={e => onChange(field, e.target.value)}
        placeholder={placeholder}
        readOnly={readOnly}
      />
      {touched && error && <div className="error-text">{label} is required</div>}
    </div>
  );
}

function Select({ label, field, options, required = true, value, onChange, touched, error }) {
  return (
    <div>
      <label style={lblStyle}>
        {label} {required && <span className="required-star">*</span>}
      </label>
      <select
        className={`form-input ${touched && error ? 'error' : ''}`}
        value={value || ""}
        onChange={e => onChange(field, e.target.value)}
      >
        <option value="">— Select —</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
      {touched && error && <div className="error-text">{label} is required</div>}
    </div>
  );
}

function FileUpload({ label, field, multiple = false, required = false, value, onChange, touched, error }) {
  return (
    <div>
      <label style={lblStyle}>
        {label} {required && <span className="required-star">*</span>}
        <span style={{ fontSize: 10, color: C.gray, fontWeight: 400, textTransform: 'none', marginLeft: 8 }}>(PDF only, max 5MB)</span>
      </label>
      <div 
        className="upload-zone"
        onClick={() => document.getElementById(field).click()}
        style={{ 
          padding: multiple && value?.length > 0 ? '1rem' : '2rem',
          borderStyle: 'dashed',
          borderColor: touched && required && (!value || (Array.isArray(value) && value.length === 0)) ? C.danger : C.grayLight
        }}
      >
        <input
          id={field}
          type="file"
          accept=".pdf"
          multiple={multiple}
          onChange={(e) => {
            const files = Array.from(e.target.files);
            const validFiles = files.filter(file => file.type === 'application/pdf' && file.size <= 5 * 1024 * 1024);
            if (multiple) {
              onChange(field, [...(value || []), ...validFiles]);
            } else {
              onChange(field, validFiles[0]);
            }
          }}
          style={{ display: 'none' }}
        />
        
        {multiple ? (
          value?.length > 0 ? (
            <div style={{ textAlign: 'left' }}>
              <p style={{ fontSize: 12, color: C.success, marginBottom: 8, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                <FaFilePdf style={{ color: C.success }} /> {value.length} file(s) selected
              </p>
              {value.map((file, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 10px', background: C.grayUltra, borderRadius: 6, marginBottom: 6 }}>
                  <span style={{ fontSize: 12, color: C.navy, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <FaFileAlt style={{ color: C.danger }} /> {file.name}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); onChange(field, value.filter((_, i) => i !== idx)); }}
                    style={{ background: C.danger, color: '#fff', border: 'none', padding: '2px 8px', borderRadius: 4, fontSize: 10, cursor: 'pointer' }}
                  >
                    <FaTimes style={{ fontSize: 10 }} />
                  </button>
                </div>
              ))}
              <p style={{ fontSize: 11, color: C.cyan, marginTop: 8, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>+ Add more files</p>
            </div>
          ) : (
            <>
              <FaUpload style={{ fontSize: 32, color: C.cyan, marginBottom: 8 }} />
              <p style={{ fontSize: 13, color: C.navy, marginBottom: 4 }}>Click to upload PDF files</p>
              <p style={{ fontSize: 11, color: C.gray }}>or drag and drop</p>
            </>
          )
        ) : (
          value ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', background: C.grayUltra, borderRadius: 8 }}>
              <span style={{ fontSize: 13, color: C.navy, display: 'flex', alignItems: 'center', gap: 8 }}>
                <FaFilePdf style={{ color: C.danger, fontSize: 18 }} /> {value.name}
              </span>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); onChange(field, null); }}
                style={{ background: C.danger, color: '#fff', border: 'none', padding: '4px 10px', borderRadius: 4, fontSize: 11, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}
              >
                <FaTimes style={{ fontSize: 10 }} /> Remove
              </button>
            </div>
          ) : (
            <>
              <FaUpload style={{ fontSize: 32, color: C.cyan, marginBottom: 8 }} />
              <p style={{ fontSize: 13, color: C.navy, marginBottom: 4 }}>Click to upload PDF file</p>
              <p style={{ fontSize: 11, color: C.gray }}>or drag and drop</p>
            </>
          )
        )}
      </div>
      {touched && required && (!value || (Array.isArray(value) && value.length === 0)) && (
        <div className="error-text">{label} is required</div>
      )}
    </div>
  );
}

const globalCSS = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Outfit', sans-serif; background: #f7fafc; color: #0d1b2a; overflow-x: hidden; }
  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: #f1f5f9; }
  ::-webkit-scrollbar-thumb { background: #00AADF; border-radius: 3px; }
  @keyframes fadeUp { from { opacity:0; transform:translateY(24px); } to { opacity:1; transform:translateY(0); } }
  @keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
  @keyframes slideRight { from { opacity:0; transform:translateX(-20px); } to { opacity:1; transform:translateX(0); } }
  @keyframes pulse { 0%,100%{opacity:1;} 50%{opacity:0.5;} }
  @keyframes scanline { 0%{transform:translateY(-100%);} 100%{transform:translateY(100vh);} }
  @keyframes gridFade { from{opacity:0;} to{opacity:0.04;} }
  .job-card-item { transition: all 0.2s ease; border-left: 3px solid transparent; cursor: pointer; }
  .job-card-item:hover { background: #e6f7fd !important; border-left-color: #00AADF !important; }
  .job-card-item.active { background: #e6f7fd !important; border-left-color: #00AADF !important; }
  .apply-btn {
    background: #00AADF; color:#fff; border:none; padding:12px 32px; border-radius:6px;
    font-size:14px; font-weight:600; font-family:'Outfit',sans-serif; cursor:pointer;
    letter-spacing:0.5px; transition:all 0.2s ease;
  }
  .apply-btn:hover { background:#0088b8; transform:translateY(-1px); box-shadow:0 8px 24px rgba(0,170,223,0.35); }
  .apply-btn:disabled { background:#94a3b8; cursor:not-allowed; transform:none; box-shadow:none; }
  .ghost-btn {
    background:transparent; color:#00AADF; border:1.5px solid #00AADF; padding:11px 24px;
    border-radius:6px; font-size:14px; font-weight:500; font-family:'Outfit',sans-serif;
    cursor:pointer; transition:all 0.2s ease;
  }
  .ghost-btn:hover { background:rgba(0,170,223,0.1); }
  .ghost-btn:disabled { color:#94a3b8; border-color:#94a3b8; cursor:not-allowed; }
  .ghost-btn:disabled:hover { background:transparent; }
  .submit-btn {
    background:#0d1b2a; color:#fff; border:none; padding:13px 36px; border-radius:6px;
    font-size:15px; font-weight:600; font-family:'Outfit',sans-serif; cursor:pointer; transition:all 0.2s ease;
  }
  .submit-btn:hover { background:#1a2f45; transform:translateY(-1px); box-shadow:0 8px 24px rgba(13,27,42,0.3); }
  .submit-btn:disabled { background:#94a3b8; cursor:not-allowed; transform:none; box-shadow:none; }
  .form-input {
    font-size:14px; font-family:'Outfit',sans-serif; padding:10px 14px;
    border:1.5px solid #e2e8f0; border-radius:8px; background:#fff; color:#0d1b2a;
    width:100%; transition:border-color 0.2s,box-shadow 0.2s; outline:none;
  }
  .form-input:focus { border-color:#00AADF; box-shadow:0 0 0 3px rgba(0,170,223,0.15); }
  .form-input.error { border-color:#e53e3e; box-shadow:0 0 0 3px rgba(229,62,62,0.15); }
  .form-input:read-only { background:#f1f5f9; color:#64748b; }
  .upload-zone {
    border:2px dashed #e2e8f0; border-radius:10px; padding:1.5rem; text-align:center;
    background:#fff; cursor:pointer; transition:all 0.2s ease;
  }
  .upload-zone:hover { border-color:#00AADF; background:#e6f7fd; }
  .stat-card {
    background:#fff; border:1px solid #e2e8f0; border-radius:12px; padding:1.25rem;
    position:relative; overflow:hidden; transition:transform 0.2s,box-shadow 0.2s;
  }
  .stat-card::before { content:''; position:absolute; top:0;left:0;right:0; height:3px; background:#00AADF; }
  .stat-card:hover { transform:translateY(-2px); box-shadow:0 8px 24px rgba(0,170,223,0.12); }
  .search-input {
    font-family:'Outfit',sans-serif; font-size:13px; padding:10px 14px 10px 38px;
    border:1.5px solid #e2e8f0; border-radius:8px; background:#f1f5f9; color:#0d1b2a;
    width:100%; outline:none; transition:all 0.2s;
  }
  .search-input:focus { border-color:#00AADF; background:#fff; box-shadow:0 0 0 3px rgba(0,170,223,0.15); }
  .section-divider {
    font-size:11px; font-weight:700; color:#64748b; text-transform:uppercase;
    letter-spacing:0.08em; padding:0.75rem 0 0.5rem; border-bottom:1.5px solid #e6f7fd;
    margin-bottom:0.75rem; display:flex; align-items:center; gap:8px;
  }
  .section-divider::before { content:''; width:3px; height:14px; background:#00AADF; border-radius:2px; }
  .error-text { color:#e53e3e; font-size:11px; margin-top:4px; font-weight:500; }
  .required-star { color:#e53e3e; margin-left:2px; }
  .entry-complete-badge {
    background:#38a169; color:#fff; font-size:10px; padding:2px 8px; border-radius:10px;
    font-weight:600; display:inline-flex; align-items:center; gap:4px;
  }
  .entry-incomplete-badge {
    background:#e2e8f0; color:#64748b; font-size:10px; padding:2px 8px; border-radius:10px;
    font-weight:600; display:inline-flex; align-items:center; gap:4px;
  }
`;

function FaviconInjector() {
  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "icon";
    link.type = "image/png";
    link.href = dhaLogo;
    document.head.appendChild(link);
    document.title = "DHA Career Portal";
    return () => {
      if (document.querySelector("link[rel='icon']")) {
        document.querySelector("link[rel='icon']").remove();
      }
    };
  }, []);
  return null;
}

function HeroSection({ jobCount }) {
  return (
    <div style={{ background: C.navy, position: "relative", overflow: "hidden", paddingBottom: "3rem" }}>
      <div style={{
        position: "absolute", inset: 0,
        backgroundImage: `linear-gradient(rgba(0,170,223,0.07) 1px,transparent 1px),linear-gradient(90deg,rgba(0,170,223,0.07) 1px,transparent 1px)`,
        backgroundSize: "48px 48px", animation: "gridFade 1.2s ease forwards",
      }} />
      <div style={{
        position: "absolute", left: 0, right: 0, height: 2,
        background: "linear-gradient(90deg,transparent,rgba(0,170,223,0.4),transparent)",
        animation: "scanline 6s linear infinite", pointerEvents: "none",
      }} />
      <div style={{
        position: "absolute", right: "-10%", top: "-20%", width: 500, height: 500, borderRadius: "50%",
        background: "radial-gradient(circle,rgba(0,170,223,0.12) 0%,transparent 70%)", pointerEvents: "none",
      }} />

      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "1rem 3rem", borderBottom: "1px solid rgba(0,170,223,0.15)", position: "relative", zIndex: 2,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <img src={dhaLogo} alt="DHA" style={{ height: 52, objectFit: "contain" }} />
          <div style={{ borderLeft: "1px solid rgba(255,255,255,0.15)", paddingLeft: 16 }}>
            <div style={{ color: "#fff", fontSize: 15, fontWeight: 700, letterSpacing: "0.5px" }}>Digital Health Agency</div>
            <div style={{ color: "rgba(255,255,255,0.5)", fontSize: 11 }}>Republic of Kenya</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "1.5rem" }}>
          {["About DHA", "Contact"].map(l => (
            <span key={l} style={{ color: "rgba(255,255,255,0.6)", fontSize: 14, cursor: "pointer" }}
              onMouseEnter={e => e.target.style.color = C.cyan}
              onMouseLeave={e => e.target.style.color = "rgba(255,255,255,0.6)"}>{l}</span>
          ))}
          <div style={{ background: C.cyan, color: "#fff", fontSize: 11, fontWeight: 700, padding: "5px 14px", borderRadius: 20, letterSpacing: "0.5px" }}>
            DHA CAREER PORTAL
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 900, margin: "0 auto", padding: "4rem 3rem 2rem", position: "relative", zIndex: 2, animation: "fadeUp 0.7s ease both" }}>
        <div style={{ marginBottom: "2.5rem", display: "flex", justifyContent: "center" }}>
          <img src={dhaLogo} alt="DHA" style={{ height: 110, objectFit: "contain", animation: "fadeIn 1s ease both 0.2s" }} />
        </div>
        <div style={{ textAlign: "center" }}>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            background: "rgba(0,170,223,0.15)", border: "1px solid rgba(0,170,223,0.3)",
            borderRadius: 20, padding: "5px 16px", marginBottom: "1.5rem",
          }}>
            <div style={{ width: 7, height: 7, borderRadius: "50%", background: C.cyan, animation: "pulse 2s ease-in-out infinite" }} />
            <span style={{ color: C.cyan, fontSize: 12, fontWeight: 700, letterSpacing: "1px" }}>ACTIVE RECRUITMENT — FY 2026/2026</span>
          </div>
          <h1 style={{ color: "#fff", fontSize: 46, fontWeight: 800, lineHeight: 1.1, marginBottom: "1rem" }}>
            Join the Future of<br /><span style={{ color: C.cyan }}>Digital Healthcare</span> in Kenya
          </h1>
          <p style={{ color: "rgba(255,255,255,0.55)", fontSize: 17, lineHeight: 1.7, maxWidth: 600, margin: "0 auto 2.5rem" }}>
            The Digital Health Agency is recruiting passionate professionals to support Kenya's national digital health transformation across all 47 counties.
          </p>
          <div style={{ display: "flex", justifyContent: "center", gap: "3rem", borderTop: "1px solid rgba(255,255,255,0.08)", paddingTop: "2rem" }}>
            {[{ value: jobCount, label: "Open Roles" }, { value: "70", label: "Total Vacancies" }, { value: "47", label: "Counties" }].map(({ value, label }) => (
              <div key={label} style={{ textAlign: "center" }}>
                <div style={{ color: C.cyan, fontSize: 32, fontWeight: 800, lineHeight: 1 }}>{value}</div>
                <div style={{ color: "rgba(255,255,255,0.45)", fontSize: 13, marginTop: 4 }}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{
        background: "rgba(0,170,223,0.08)", borderTop: "1px solid rgba(0,170,223,0.15)",
        borderBottom: "1px solid rgba(0,170,223,0.15)", padding: "0.75rem 3rem",
        display: "flex", gap: "2rem", flexWrap: "wrap", position: "relative", zIndex: 2, marginTop: "2rem",
      }}>
        {["✓  Applications are free of charge", "✓  Canvassing leads to disqualification",
          "✓  Only shortlisted candidates will be contacted", "✓  DHA is an equal opportunity employer"]
          .map(n => <span key={n} style={{ color: "rgba(255,255,255,0.55)", fontSize: 12 }}>{n}</span>)}
      </div>
    </div>
  );
}

function EducationEntry({ edu, idx, onUpdate, onRemove, canRemove, isLast, onFileChange, onRemoveFile, jobGrade }) {
  const [touched, setTouched] = useState(false);
  
  const needsFieldOfStudy = ["Bachelors Degree", "Masters Degree", "Doctorate (PHD)"].includes(edu.level);
  const isAssistantSupport = jobGrade === "DUH 7";
  const isSupport = jobGrade === "DUH 6";
  
  const compulsoryCertLevels = isAssistantSupport 
    ? ["KCSE Certificate", "Diploma / Certificate"]
    : isSupport 
    ? ["KCSE Certificate", "Diploma / Certificate", "Bachelors Degree"]
    : [];

  const showCertificateUpload = edu.level && true;
  const isCertCompulsory = compulsoryCertLevels.includes(edu.level);

  const isComplete = edu.level && (needsFieldOfStudy ? edu.fieldOfStudy && edu.institution && edu.year : edu.institution && edu.year)
    && (!isCertCompulsory || edu.certificateFile);

  const lblStyle = { fontSize: 12, fontWeight: 600, color: C.textMuted, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 6, display: "block" };

  return (
    <div style={{ background: isComplete ? "#f0fff4" : C.grayUltra, borderRadius: 10, padding: "1rem", marginBottom: 12, border: `2px solid ${isComplete ? C.success : "transparent"}` }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: C.navy }}>Education {idx + 1}</span>
          {isComplete ? (
            <span className="entry-complete-badge">✓ Complete</span>
          ) : (
            <span className="entry-incomplete-badge">○ Incomplete</span>
          )}
        </div>
        {canRemove && (
          <button type="button" onClick={onRemove} style={{ background: C.danger, color: "#fff", border: "none", padding: "6px 12px", borderRadius: 6, fontSize: 12, cursor: "pointer" }}>
            Remove
          </button>
        )}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div>
          <label style={lblStyle}>Education Level <span className="required-star">*</span></label>
          <select
            className={`form-input ${touched.educationLevel && !edu.level ? 'error' : ''}`}
            value={edu.level}
            onChange={e => onUpdate("level", e.target.value)}
            onBlur={() => setTouched(t => ({ ...t, educationLevel: true }))}
          >
            <option value="">— Select Level —</option>
            {EDUCATION_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
          </select>
          {touched.educationLevel && !edu.level && <div className="error-text">Education level is required</div>}
        </div>

        {needsFieldOfStudy && (
          <div>
            <label style={lblStyle}>Field of Study <span className="required-star">*</span></label>
            <input
              className={`form-input ${touched.fieldOfStudy && !edu.fieldOfStudy ? 'error' : ''}`}
              placeholder="e.g. Computer Science"
              value={edu.fieldOfStudy || ""}
              onChange={e => onUpdate("fieldOfStudy", e.target.value)}
              onBlur={() => setTouched(t => ({ ...t, fieldOfStudy: true }))}
            />
            {touched.fieldOfStudy && !edu.fieldOfStudy && <div className="error-text">Field of study is required</div>}
          </div>
        )}

        <div>
          <label style={lblStyle}>Institution <span className="required-star">*</span></label>
          <input
            className={`form-input ${touched.institution && !edu.institution ? 'error' : ''}`}
            placeholder="Name of institution"
            value={edu.institution || ""}
            onChange={e => onUpdate("institution", e.target.value)}
            onBlur={() => setTouched(t => ({ ...t, institution: true }))}
          />
          {touched.institution && !edu.institution && <div className="error-text">Institution is required</div>}
        </div>

        <div>
          <label style={lblStyle}>Year of Completion <span className="required-star">*</span></label>
          <input
            className={`form-input ${touched.year && !edu.year ? 'error' : ''}`}
            type="number"
            placeholder="e.g. 2019"
            value={edu.year || ""}
            onChange={e => onUpdate("year", e.target.value)}
            onBlur={() => setTouched(t => ({ ...t, year: true }))}
          />
          {touched.year && !edu.year && <div className="error-text">Year is required</div>}
        </div>
      </div>

      {showCertificateUpload && (
        <div style={{ marginTop: 12 }}>
          <label style={lblStyle}>
            {edu.level ? `Attach Certificate for ${edu.level} (PDF)` : 'Attach Certificate (PDF)'} {isCertCompulsory && <span className="required-star">*</span>}
            {!isCertCompulsory && <span style={{ fontSize: 10, color: C.gray, fontWeight: 400, textTransform: 'none', marginLeft: 8 }}>({isCertCompulsory ? 'Required' : 'Optional'})</span>}
          </label>
          {edu.certificateFile ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', background: isCertCompulsory ? C.successLight : C.grayUltra, borderRadius: 8, border: `1px solid ${isCertCompulsory ? C.success : C.grayLight}` }}>
              <span style={{ fontSize: 12, color: C.navy, display: 'flex', alignItems: 'center', gap: 8 }}>
                <FaFilePdf style={{ color: C.danger }} /> {edu.certificateFile.name}
              </span>
              <button
                type="button"
                onClick={() => onRemoveFile(idx)}
                style={{ background: C.danger, color: '#fff', border: 'none', padding: '4px 10px', borderRadius: 4, fontSize: 11, cursor: 'pointer' }}
              >
                <FaTimes />
              </button>
            </div>
          ) : (
            <div 
              className={`upload-zone ${touched[`cert_${idx}`] && isCertCompulsory && !edu.certificateFile ? 'error' : ''}`}
              onClick={() => document.getElementById(`edu-cert-${idx}`).click()}
              style={{ padding: '1rem', cursor: 'pointer', borderColor: touched[`cert_${idx}`] && isCertCompulsory && !edu.certificateFile ? C.danger : C.grayLight }}
            >
              <input
                id={`edu-cert-${idx}`}
                type="file"
                accept=".pdf"
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (file) {
                    onFileChange(idx, file);
                    setTouched(t => ({ ...t, [`cert_${idx}`]: true }));
                  }
                }}
                style={{ display: 'none' }}
              />
              <p style={{ fontSize: 12, color: C.textMuted }}>
                <FaUpload style={{ marginRight: 6, color: C.cyan }} />
                Click to attach certificate (PDF only, max 5MB)
              </p>
            </div>
          )}
          {touched[`cert_${idx}`] && isCertCompulsory && !edu.certificateFile && <div className="error-text">Certificate is required for this education level</div>}
        </div>
      )}
    </div>
  );
}

function WorkExperienceEntry({ exp, idx, onUpdate, onRemove, canRemove }) {
  const [touched, setTouched] = useState(false);
  const isComplete = exp.organisation && exp.position && exp.yearsFrom && exp.yearsTo;
  const lblStyle = { fontSize: 12, fontWeight: 600, color: C.textMuted, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 6, display: "block" };

  return (
    <div style={{ background: isComplete ? "#f0fff4" : C.grayUltra, borderRadius: 10, padding: "1rem", marginBottom: 12, border: `2px solid ${isComplete ? C.success : "transparent"}` }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: C.navy }}>Work Experience {idx + 1}</span>
          {isComplete ? (
            <span className="entry-complete-badge">✓ Complete</span>
          ) : (
            <span className="entry-incomplete-badge">○ Incomplete</span>
          )}
        </div>
        {canRemove && (
          <button type="button" onClick={onRemove} style={{ background: C.danger, color: "#fff", border: "none", padding: "6px 12px", borderRadius: 6, fontSize: 12, cursor: "pointer" }}>
            Remove
          </button>
        )}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 12 }}>
        <div>
          <label style={lblStyle}>Organisation <span className="required-star">*</span></label>
          <input
            className={`form-input ${touched.organisation && !exp.organisation ? 'error' : ''}`}
            placeholder="e.g. Ministry of Health"
            value={exp.organisation || ""}
            onChange={e => onUpdate("organisation", e.target.value)}
            onBlur={() => setTouched(t => ({ ...t, organisation: true }))}
          />
          {touched.organisation && !exp.organisation && <div className="error-text">Organisation is required</div>}
        </div>

        <div>
          <label style={lblStyle}>Job Title <span className="required-star">*</span></label>
          <input
            className={`form-input ${touched.position && !exp.position ? 'error' : ''}`}
            placeholder="e.g. IT Support Officer"
            value={exp.position || ""}
            onChange={e => onUpdate("position", e.target.value)}
            onBlur={() => setTouched(t => ({ ...t, position: true }))}
          />
          {touched.position && !exp.position && <div className="error-text">Job title is required</div>}
        </div>

        <div>
          <label style={lblStyle}>From Year <span className="required-star">*</span></label>
          <input
            className={`form-input ${touched.yearsFrom && !exp.yearsFrom ? 'error' : ''}`}
            type="number"
            placeholder="e.g. 2019"
            value={exp.yearsFrom || ""}
            onChange={e => onUpdate("yearsFrom", e.target.value)}
            onBlur={() => setTouched(t => ({ ...t, yearsFrom: true }))}
          />
          {touched.yearsFrom && !exp.yearsFrom && <div className="error-text">Start year is required</div>}
        </div>

        <div>
          <label style={lblStyle}>To Year <span className="required-star">*</span></label>
          <input
            className={`form-input ${touched.yearsTo && !exp.yearsTo ? 'error' : ''}`}
            type="number"
            placeholder="e.g. 2023"
            value={exp.yearsTo || ""}
            onChange={e => onUpdate("yearsTo", e.target.value)}
            onBlur={() => setTouched(t => ({ ...t, yearsTo: true }))}
          />
          {touched.yearsTo && !exp.yearsTo && <div className="error-text">End year is required</div>}
        </div>
      </div>
    </div>
  );
}

function ApplyForm({ job }) {
  const [form, setForm] = useState({
    firstName: "",
    otherName: "",
    surname: "",
    idNo: "",
    age: "",
    gender: "",
    ethnicGroup: "",
    homeCounty: "",
    subCounty: "",
    disabilityStatus: "",
    disabilityCertificateFile: null,
    vacancyNumber: job.ref,
    jobGroup: job.grade,
    educationBackground: [{ level: "", fieldOfStudy: "", institution: "", year: "", certificateFile: null }],
    workExperience: [{ organisation: "", position: "", yearsFrom: "", yearsTo: "" }],
    professionalCerts: [{ name: "", issuer: "", file: null }],
    email: "",
    phone: "",
    cvFile: null,
    idFile: null,
    coverLetterFile: null,
  });

  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [referenceNumber, setReferenceNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [error, setError] = useState("");

  const generateRef = () => `DHA/${job.ref.split('/')[1]}/${Date.now().toString().slice(-6)}`;

  const isEducationComplete = (edu) => {
    const needsFieldOfStudy = ["Bachelors Degree", "Masters Degree", "Doctorate (PHD)"].includes(edu.level);
    const isAssistantSupport = job.grade === "DUH 7";
    const isSupport = job.grade === "DUH 6";
    const needsCertificate = isAssistantSupport 
      ? ["KCSE Certificate", "Diploma / Certificate"].includes(edu.level)
      : isSupport 
      ? ["KCSE Certificate", "Diploma / Certificate", "Bachelors Degree"].includes(edu.level)
      : false;
    if (!edu.level || !edu.institution || !edu.year) return false;
    if (needsFieldOfStudy && !edu.fieldOfStudy) return false;
    if (needsCertificate && !edu.certificateFile) return false;
    return true;
  };

  const isWorkExperienceComplete = (exp) => {
    return exp.organisation && exp.position && exp.yearsFrom && exp.yearsTo;
  };

  const canAddEducation = form.educationBackground.every(edu => isEducationComplete(edu));
  const canAddWorkExperience = form.workExperience.every(exp => isWorkExperienceComplete(exp));

  const updateEducation = (idx, field, value) => {
    const newEducation = [...form.educationBackground];
    newEducation[idx] = { ...newEducation[idx], [field]: value };
    setForm(f => ({ ...f, educationBackground: newEducation }));
  };

  const addEducation = () => {
    if (canAddEducation) {
      setForm(f => ({ ...f, educationBackground: [...f.educationBackground, { level: "", fieldOfStudy: "", institution: "", year: "", certificateFile: null }] }));
    }
  };

  const removeEducation = (idx) => {
    if (form.educationBackground.length > 1) {
      setForm(f => ({ ...f, educationBackground: f.educationBackground.filter((_, i) => i !== idx) }));
    }
  };

  const handleEducationFileChange = (idx, file) => {
    if (file && file.type === 'application/pdf' && file.size <= 5 * 1024 * 1024) {
      const newEducation = [...form.educationBackground];
      newEducation[idx] = { ...newEducation[idx], certificateFile: file };
      setForm(f => ({ ...f, educationBackground: newEducation }));
    } else {
      setError("Only PDF files under 5MB are allowed");
    }
  };

  const handleEducationFileRemove = (idx) => {
    const newEducation = [...form.educationBackground];
    newEducation[idx] = { ...newEducation[idx], certificateFile: null };
    setForm(f => ({ ...f, educationBackground: newEducation }));
  };

  const updateWorkExperience = (idx, field, value) => {
    const newExperience = [...form.workExperience];
    newExperience[idx] = { ...newExperience[idx], [field]: value };
    setForm(f => ({ ...f, workExperience: newExperience }));
  };

  const addWorkExperience = () => {
    if (canAddWorkExperience) {
      setForm(f => ({ ...f, workExperience: [...f.workExperience, { organisation: "", position: "", yearsFrom: "", yearsTo: "" }] }));
    }
  };

  const removeWorkExperience = (idx) => {
    if (form.workExperience.length > 1) {
      setForm(f => ({ ...f, workExperience: f.workExperience.filter((_, i) => i !== idx) }));
    }
  };

  const validateIdNo = (value) => {
    if (!value) return false;
    const digitsOnly = value.replace(/\D/g, '');
    return digitsOnly.length >= 7 && digitsOnly.length <= 8;
  };

  const handleIdNoChange = (field, value) => {
    const digitsOnly = value.replace(/\D/g, '');
    setForm(f => ({ ...f, [field]: digitsOnly }));
    setTouched(t => ({ ...t, [field]: true }));
  };

  const validateForm = () => {
    const required = [
      { field: 'firstName', label: 'First Name' },
      { field: 'surname', label: 'Surname' },
      { field: 'idNo', label: 'National ID (7-8 digits)' },
      { field: 'age', label: 'Age' },
      { field: 'gender', label: 'Gender' },
      { field: 'ethnicGroup', label: 'Ethnic Group' },
      { field: 'homeCounty', label: 'Home County' },
      { field: 'disabilityStatus', label: 'Disability Status' },
      { field: 'email', label: 'Email Address' },
      { field: 'phone', label: 'Phone Number' },
      { field: 'coverLetterFile', label: 'Cover Letter' },
    ];

    for (const { field, label } of required) {
      if (!form[field] || form[field].toString().trim() === '') {
        return `${label} is required`;
      }
    }

    const hasEducation = form.educationBackground.some(edu => isEducationComplete(edu));
    if (!hasEducation) {
      return 'At least one Education entry is required';
    }

    if (job.grade === "DUH 7") {
      const minLevel = form.educationBackground.find(edu => 
        ["Diploma / Certificate", "Bachelors Degree", "Masters Degree", "Doctorate (PHD)"].includes(edu.level)
      );
      if (!minLevel) {
        return 'Project County Assistant Support Officer requires at least a Diploma';
      }
    }
    if (job.grade === "DUH 6") {
      const minLevel = form.educationBackground.find(edu => 
        ["Bachelors Degree", "Masters Degree", "Doctorate (PHD)"].includes(edu.level)
      );
      if (!minLevel) {
        return 'Project County Support Officer requires at least a Bachelor\'s Degree';
      }
    }

    const hasWorkExp = form.workExperience.some(exp => isWorkExperienceComplete(exp));
    if (!hasWorkExp) {
      return 'At least one Work Experience entry is required';
    }

    if (!form.cvFile) {
      return 'CV / Resume is required (PDF file)';
    }

    if (!form.idFile) {
      return 'National ID / Passport is required (PDF file)';
    }

    if (form.disabilityStatus === "Yes" && !form.disabilityCertificateFile) {
      return 'Disability Registration Certificate / NCPWD Registration Certificate is required (PDF file)';
    }

    return null;
  };

  const convertFileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = error => reject(error);
    });
  };

  const convertAllFilesToBase64 = async (formData) => {
    const converted = { ...formData };
    
    if (formData.cvFile) {
      converted.cvFile = await convertFileToBase64(formData.cvFile);
    }
    if (formData.idFile) {
      converted.idFile = await convertFileToBase64(formData.idFile);
    }
    if (formData.coverLetterFile) {
      converted.coverLetterFile = await convertFileToBase64(formData.coverLetterFile);
    }
    if (formData.disabilityCertificateFile) {
      converted.disabilityCertificateFile = await convertFileToBase64(formData.disabilityCertificateFile);
    }
    if (formData.educationBackground) {
      converted.educationBackground = await Promise.all(
        formData.educationBackground.map(async (edu) => ({
          ...edu,
          certificateFile: edu.certificateFile ? await convertFileToBase64(edu.certificateFile) : null
        }))
      );
    }
    if (formData.professionalCerts) {
      converted.professionalCerts = await Promise.all(
        formData.professionalCerts.map(async (cert) => ({
          ...cert,
          file: cert.file ? await convertFileToBase64(cert.file) : null
        }))
      );
    }
    return converted;
  };

  const handleSubmit = async () => {
    setError("");

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      const filesConverted = await convertAllFilesToBase64(form);
      const submitData = {
        ...filesConverted,
        referenceNumber: generateRef()
      };

      const token = localStorage.getItem('dha_token');
      
      const res = await fetch('/api/applications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token || ''}`
        },
        body: JSON.stringify({
          jobId: job.id,
          jobTitle: job.title,
          jobRef: job.ref,
          formData: submitData
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Submission failed');
      setReferenceNumber(data.referenceNumber || `DHA/${job.ref.split('/')[1]}/${data.applicationId?.slice(-6)}` || generateRef());
      setSubmitted(true);
      alert('Application submitted successfully!\nReference: ' + (data.referenceNumber || setReferenceNumber));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFieldChange = (field, value) => {
    setForm(f => ({ ...f, [field]: value }));
    setTouched(t => ({ ...t, [field]: true }));
  };

  const handleFileChange = (field, file) => {
    if (file) {
      if (file.type && file.type !== 'application/pdf') {
        setError('Only PDF files are allowed');
        return;
      }
      if (file.size && file.size > 5 * 1024 * 1024) {
        setError('File too large. Maximum size is 5MB');
        return;
      }
    }
    setError("");
    setForm(f => ({ ...f, [field]: file }));
    setTouched(t => ({ ...t, [field]: true }));
  };

  const handleSaveDraft = async () => {
    setSavingDraft(true);
    setError("");
    try {
      const draftData = {
        jobId: job.id,
        jobTitle: job.title,
        jobRef: job.ref,
        formData: form,
        isDraft: true
      };

      localStorage.setItem(`draft_${job.id}`, JSON.stringify(draftData));
      
      alert('Draft saved successfully! You can continue later.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingDraft(false);
    }
  };

  if (submitted) return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(13,27,42,0.85)',
      backdropFilter: 'blur(4px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
      padding: '2rem',
      animation: 'fadeIn 0.3s ease'
    }}>
      <div style={{
        background: '#fff',
        borderRadius: 24,
        padding: '2.5rem',
        maxWidth: 550,
        width: '100%',
        textAlign: 'center',
        animation: 'fadeUp 0.4s ease both',
        boxShadow: '0 25px 80px rgba(0,0,0,0.3)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Top accent bar */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 5,
          background: 'linear-gradient(90deg, #00AADF, #38a169)'
        }} />

        {/* Success Icon with animation */}
        <div style={{
          background: 'linear-gradient(135deg, #38a169 0%, #2f855a 100%)',
          borderRadius: '50%',
          width: 90,
          height: 90,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 1.5rem',
          boxShadow: '0 8px 24px rgba(56,161,105,0.4)',
          animation: 'pulse 2s ease-in-out infinite'
        }}>
          <span style={{ fontSize: 45, color: '#fff' }}>✓</span>
        </div>

        <img src={dhaLogo} alt="DHA" style={{ height: 50, marginBottom: '1rem', objectFit: 'contain' }} />

        <h2 style={{ fontSize: 26, fontWeight: 800, color: C.navy, marginBottom: 6 }}>🎉 Success!</h2>
        <p style={{ fontSize: 18, fontWeight: 600, color: C.success, marginBottom: '1.5rem' }}>Application Submitted Successfully</p>

        <div style={{
          background: 'linear-gradient(135deg, #f0fff4 0%, #e6f7fd 100%)',
          borderRadius: 16,
          padding: '1.5rem',
          marginBottom: '1.5rem',
          textAlign: 'left',
          border: '1px solid rgba(56,161,105,0.2)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <span style={{ fontSize: 20 }}>📋</span>
            <span style={{ fontSize: 14, fontWeight: 700, color: C.navy }}>{job.title}</span>
          </div>
          <div style={{ height: 1, background: 'rgba(0,0,0,0.1)', margin: '12px 0' }} />
          <p style={{ fontSize: 13, color: C.gray, marginBottom: 6 }}>
            <strong style={{ color: C.navy }}>Reference:</strong> {job.ref}
          </p>
          <p style={{ fontSize: 13, color: C.gray, marginBottom: 6 }}>
            <strong style={{ color: C.navy }}>Your Application Ref:</strong>{' '}
            <span style={{ color: C.cyan, fontFamily: 'monospace', fontWeight: 700, fontSize: 14 }}>{referenceNumber}</span>
          </p>
          <p style={{ fontSize: 12, color: C.gray }}>
            <strong>Submitted:</strong> {new Date().toLocaleString()}
          </p>
        </div>

        <div style={{
          background: '#fff7ed',
          border: '1px solid #fed7aa',
          borderRadius: 12,
          padding: '1rem 1.25rem',
          marginBottom: '1.5rem',
          textAlign: 'left',
          display: 'flex',
          alignItems: 'flex-start',
          gap: 12
        }}>
          <span style={{ fontSize: 24 }}>📧</span>
          <div>
            <p style={{ fontSize: 13, color: '#9a3412', fontWeight: 700, marginBottom: 4 }}>Check Your Email</p>
            <p style={{ fontSize: 12, color: C.gray, lineHeight: 1.5 }}>A confirmation email has been sent to your registered email address with all the details.</p>
          </div>
        </div>

        <div style={{ textAlign: 'left', marginBottom: '1.5rem' }}>
          <p style={{ fontSize: 13, fontWeight: 700, color: C.navy, marginBottom: 12 }}>What happens next?</p>
          <div style={{ display: 'grid', gap: 10 }}>
            {[
              { icon: '🔍', text: 'Your application is now under review by our recruitment team' },
              { icon: '📞', text: 'Only shortlisted candidates will be contacted' },
              { icon: '📊', text: 'Track your application status in your dashboard' },
              { icon: '✏️', text: 'Ensure your contact details are up to date' }
            ].map((item, idx) => (
              <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                <span style={{ fontSize: 16 }}>{item.icon}</span>
                <span style={{ fontSize: 12, color: C.gray, lineHeight: 1.5 }}>{item.text}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: '1.5rem' }}>
          <button
            onClick={() => window.location.reload()}
            style={{
              background: C.cyan,
              color: '#fff',
              border: 'none',
              padding: '14px 32px',
              borderRadius: 10,
              fontSize: 15,
              fontWeight: 700,
              cursor: 'pointer',
              fontFamily: "'Outfit',sans-serif",
              boxShadow: '0 4px 16px rgba(0,170,223,0.35)',
              transition: 'all 0.2s'
            }}
            onMouseEnter={e => {
              e.target.style.background = C.cyanDark;
              e.target.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={e => {
              e.target.style.background = C.cyan;
              e.target.style.transform = 'translateY(0)';
            }}
          >
            Go to Dashboard →
          </button>
        </div>

        <div style={{
          padding: '1rem',
          background: C.grayUltra,
          borderRadius: 10,
          fontSize: 11,
          color: C.gray,
          lineHeight: 1.6
        }}>
          <p style={{ marginBottom: 4 }}><strong>Important:</strong> DHA will never ask for payment during recruitment.</p>
          <p>Applications are free of charge. Report any suspicious activity.</p>
        </div>
      </div>
    </div>
  );

  return (
    <div style={{ background: "#fff", border: `1px solid ${C.grayLight}`, borderRadius: 16, padding: "2rem", marginTop: "1rem" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: "1.5rem", paddingBottom: "1rem", borderBottom: `2px solid ${C.cyanLight}` }}>
        <div style={{ width: 40, height: 40, borderRadius: 10, background: C.cyanLight, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <img src={dhaLogo} alt="DHA" style={{ height: 28, objectFit: "contain" }} />
        </div>
        <div>
          <h3 style={{ fontSize: 18, fontWeight: 700, color: C.navy }}>Application Process</h3>
          <p style={{ fontSize: 13, color: C.gray }}>{job.title} · {job.ref} · {job.grade}</p>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        <div style={{ gridColumn: "1 / -1" }}><div className="section-divider">Personal Information</div></div>
        <Input label="First Name" field="firstName" placeholder="e.g. Amina" value={form.firstName} onChange={handleFieldChange} touched={touched.firstName} error={!form.firstName} />
        <Input label="Other Name" field="otherName" placeholder="e.g. Wanjiku" value={form.otherName} onChange={handleFieldChange} touched={touched.otherName} error={!form.otherName} />
        <Input label="Surname" field="surname" placeholder="e.g. Kamau" value={form.surname} onChange={handleFieldChange} touched={touched.surname} error={!form.surname} />
        <Input label="National ID Number (7-8 digits)" field="idNo" placeholder="e.g. 12345678" value={form.idNo} onChange={handleIdNoChange} touched={touched.idNo} error={!form.idNo} />
        <Input label="Age" field="age" type="number" placeholder="e.g. 28" value={form.age} onChange={handleFieldChange} touched={touched.age} error={!form.age} />
        <Select label="Gender" field="gender" options={["Male", "Female"]} value={form.gender} onChange={handleFieldChange} touched={touched.gender} error={!form.gender} />
        <Select label="Ethnic Group" field="ethnicGroup" options={ETHNIC_GROUPS} value={form.ethnicGroup} onChange={handleFieldChange} touched={touched.ethnicGroup} error={!form.ethnicGroup} />
        <Select label="Home County" field="homeCounty" options={COUNTIES} value={form.homeCounty} onChange={handleFieldChange} touched={touched.homeCounty} error={!form.homeCounty} />
        <Select label="Sub-County" field="subCounty" options={form.homeCounty ? (SUBCOUNTIES[form.homeCounty] || ["Select a county first"]) : ["Select a county first"]} value={form.subCounty} onChange={handleFieldChange} touched={touched.subCounty} error={!form.subCounty} />
        <Select label="Disability Status" field="disabilityStatus" options={["No", "Yes"]} value={form.disabilityStatus} onChange={handleFieldChange} touched={touched.disabilityStatus} error={!form.disabilityStatus} />
        {form.disabilityStatus === "Yes" && (
          <div style={{ gridColumn: "1 / -1" }}>
            <FileUpload
              label="Disability Registration Certificate / NCPWD Registration Certificate"
              field="disabilityCertificateFile"
              required={true}
              value={form.disabilityCertificateFile}
              onChange={handleFileChange}
              touched={touched.disabilityCertificateFile}
              error={!form.disabilityCertificateFile}
            />
          </div>
        )}
        <Input label="Email Address" field="email" type="email" placeholder="you@example.com" value={form.email} onChange={handleFieldChange} touched={touched.email} error={!form.email} />
        <Input label="Phone Number" field="phone" type="tel" placeholder="+254 xxx xxx xxx" value={form.phone} onChange={handleFieldChange} touched={touched.phone} error={!form.phone} />

        <div style={{ gridColumn: "1 / -1" }}><div className="section-divider">Vacancy Information</div></div>
        <Input label="Vacancy Number" field="vacancyNumber" readOnly value={form.vacancyNumber} onChange={handleFieldChange} touched={touched.vacancyNumber} error={!form.vacancyNumber} />
        <Input label="Job Group" field="jobGroup" readOnly value={form.jobGroup} onChange={handleFieldChange} touched={touched.jobGroup} error={!form.jobGroup} />

        <div style={{ gridColumn: "1 / -1" }}><div className="section-divider">Education Background - All academic qualifications</div></div>
        {form.educationBackground.map((edu, idx) => (
          <div key={idx} style={{ gridColumn: "1 / -1" }}>
            <EducationEntry
              edu={edu}
              idx={idx}
              onUpdate={(field, value) => updateEducation(idx, field, value)}
              onRemove={() => removeEducation(idx)}
              canRemove={form.educationBackground.length > 1}
              isLast={idx === form.educationBackground.length - 1}
              onFileChange={handleEducationFileChange}
              onRemoveFile={handleEducationFileRemove}
              jobGrade={job.grade}
            />
          </div>
        ))}
        <button
          type="button"
          onClick={addEducation}
          className="ghost-btn"
          disabled={!canAddEducation}
          style={{ gridColumn: "1 / -1", marginBottom: 12 }}
          title={!canAddEducation ? "Complete the current education entry first" : "Add another education"}
        >
          {!canAddEducation ? "✓ Complete Current Entry to Add More" : "+ Add Another Education"}
        </button>

        <div style={{ gridColumn: "1 / -1" }}><div className="section-divider">Work Experience</div></div>
        {form.workExperience.map((exp, idx) => (
          <div key={idx} style={{ gridColumn: "1 / -1" }}>
            <WorkExperienceEntry
              exp={exp}
              idx={idx}
              onUpdate={(field, value) => updateWorkExperience(idx, field, value)}
              onRemove={() => removeWorkExperience(idx)}
              canRemove={form.workExperience.length > 1}
            />
          </div>
        ))}
        <button
          type="button"
          onClick={addWorkExperience}
          className="ghost-btn"
          disabled={!canAddWorkExperience}
          style={{ gridColumn: "1 / -1", marginBottom: 12 }}
          title={!canAddWorkExperience ? "Complete the current work experience entry first" : "Add another work experience"}
        >
          {!canAddWorkExperience ? "✓ Complete Current Entry to Add More" : "+ Add Another Work Experience"}
        </button>

        <div style={{ gridColumn: "1 / -1" }}><div className="section-divider">Professional Certifications</div></div>
        <div style={{ gridColumn: "1 / -1" }}>
          <p style={{ fontSize: 12, color: C.textMuted, marginBottom: 12 }}>Add relevant professional certifications you hold (optional)</p>
          {form.professionalCerts.map((cert, idx) => (
            <div key={idx} style={{ background: C.grayUltra, borderRadius: 10, padding: "1rem", marginBottom: 10, border: "2px solid transparent" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: C.navy }}>Certification {idx + 1}</span>
                <button type="button" onClick={() => {
                  const newCerts = form.professionalCerts.filter((_, i) => i !== idx);
                  setForm(f => ({ ...f, professionalCerts: newCerts }));
                }} style={{ background: C.danger, color: "#fff", border: "none", padding: "4px 10px", borderRadius: 4, fontSize: 11, cursor: "pointer" }}>
                  Remove
                </button>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600, color: C.textMuted, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4, display: "block" }}>
                    Certification Name <span style={{ color: C.danger }}>*</span>
                  </label>
                  <input
                    className="form-input"
                    placeholder="e.g. DHIS2 Certification"
                    value={cert.name || ""}
                    onChange={e => {
                      const newCerts = [...form.professionalCerts];
                      newCerts[idx] = { ...newCerts[idx], name: e.target.value };
                      setForm(f => ({ ...f, professionalCerts: newCerts }));
                    }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600, color: C.textMuted, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4, display: "block" }}>
                    Issuing Organization
                  </label>
                  <input
                    className="form-input"
                    placeholder="e.g. WHO, HIMSS"
                    value={cert.issuer || ""}
                    onChange={e => {
                      const newCerts = [...form.professionalCerts];
                      newCerts[idx] = { ...newCerts[idx], issuer: e.target.value };
                      setForm(f => ({ ...f, professionalCerts: newCerts }));
                    }}
                  />
                </div>
              </div>
              <div style={{ marginTop: 10 }}>
                <label style={{ fontSize: 11, fontWeight: 600, color: C.textMuted, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4, display: "block" }}>
                  Attach Certificate (PDF)
                </label>
                {cert.file ? (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', background: C.successLight, borderRadius: 8, border: `1px solid ${C.success}` }}>
                    <span style={{ fontSize: 12, color: C.navy, display: 'flex', alignItems: 'center', gap: 8 }}>
                      <FaFilePdf style={{ color: C.danger }} /> {cert.file.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const newCerts = [...form.professionalCerts];
                        newCerts[idx] = { ...newCerts[idx], file: null };
                        setForm(f => ({ ...f, professionalCerts: newCerts }));
                      }}
                      style={{ background: C.danger, color: '#fff', border: 'none', padding: '4px 10px', borderRadius: 4, fontSize: 11, cursor: 'pointer' }}
                    >
                      <FaTimes />
                    </button>
                  </div>
                ) : (
                  <div
                    className="upload-zone"
                    onClick={() => document.getElementById(`prof-cert-${idx}`).click()}
                    style={{ padding: '0.75rem', cursor: 'pointer' }}
                  >
                    <input
                      id={`prof-cert-${idx}`}
                      type="file"
                      accept=".pdf"
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (file && file.type === 'application/pdf' && file.size <= 5 * 1024 * 1024) {
                          const newCerts = [...form.professionalCerts];
                          newCerts[idx] = { ...newCerts[idx], file: file };
                          setForm(f => ({ ...f, professionalCerts: newCerts }));
                        }
                      }}
                      style={{ display: 'none' }}
                    />
                    <p style={{ fontSize: 11, color: C.textMuted }}>
                      <FaUpload style={{ marginRight: 6, color: C.cyan }} />
                      Attach certificate (PDF only, max 5MB)
                    </p>
                  </div>
                )}
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={() => setForm(f => ({ ...f, professionalCerts: [...f.professionalCerts, { name: "", issuer: "", file: null }] }))}
            className="ghost-btn"
            style={{ marginTop: 8 }}
          >
            + Add Certification
          </button>
        </div>

        <div style={{ gridColumn: "1 / -1" }}><div className="section-divider">Supporting Documents</div></div>
        <FileUpload
          label="CV / Resume"
          field="cvFile"
          required={true}
          value={form.cvFile}
          onChange={handleFileChange}
          touched={touched.cvFile}
          error={!form.cvFile}
        />
        <FileUpload
          label="National ID / Passport"
          field="idFile"
          required={true}
          value={form.idFile}
          onChange={handleFileChange}
          touched={touched.idFile}
          error={!form.idFile}
        />

        <div style={{ gridColumn: "1 / -1" }}><div className="section-divider">Cover Letter</div></div>
        <div style={{ gridColumn: "1 / -1" }}>
          <p style={{ fontSize: 11, color: C.gray, marginBottom: 10 }}>
            <em>Cover letter should be addressed to the Chief Executive Officer, Digital Health Agency (DHA)</em>
          </p>
          <FileUpload
            label="Upload Cover Letter"
            field="coverLetterFile"
            required={true}
            value={form.coverLetterFile}
            onChange={handleFileChange}
            touched={touched.coverLetterFile}
            error={!form.coverLetterFile}
          />
        </div>
      </div>

      <div style={{ display: "flex", gap: 12, marginTop: "1.5rem", alignItems: "center", flexWrap: "wrap" }}>
        {error && (
          <div style={{ background: "#fff5f5", border: "1px solid #feb2b2", color: C.danger, padding: "12px", borderRadius: 8, fontSize: 13, width: "100%" }}>
            {error}
          </div>
        )}
        <button className="submit-btn" onClick={handleSubmit} disabled={loading || savingDraft}>
          {loading ? 'Submitting...' : 'Submit Application →'}
        </button>
        <button 
          className="ghost-btn" 
          onClick={handleSaveDraft} 
          disabled={loading || savingDraft}
          style={{ padding: '13px 24px', fontSize: 15, fontWeight: 600 }}
        >
          {savingDraft ? 'Saving...' : '💾 Save Draft'}
        </button>
      </div>

      <div style={{ marginTop: "1.5rem", padding: "1rem 1.25rem", background: C.grayUltra, borderRadius: 10, borderLeft: `3px solid ${C.cyan}` }}>
        <p style={{ fontSize: 12, color: C.gray, lineHeight: 1.7 }}>
          By submitting you confirm all information is accurate. Misrepresentation leads to automatic disqualification.
          DHA is an equal opportunity employer — women, persons with disabilities and persons from marginalised regions are encouraged to apply.
        </p>
      </div>
    </div>
  );
}

function DetailPanel({ job }) {
  const applyRef = useRef(null);
  const [tab, setTab] = useState("details");
  const scrollToApply = () => { setTab("apply"); setTimeout(() => applyRef.current?.scrollIntoView({ behavior: "smooth" }), 50); };

  return (
    <div style={{ padding: "2.5rem", maxWidth: 820, animation: "fadeUp 0.35s ease both" }}>
      <div style={{ background: C.navy, borderRadius: 16, padding: "2rem 2.5rem", marginBottom: "1.5rem", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", right: -40, top: -40, width: 200, height: 200, borderRadius: "50%", background: "radial-gradient(circle,rgba(0,170,223,0.15) 0%,transparent 70%)" }} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, flexWrap: "wrap" }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
              <div style={{ background: "rgba(0,170,223,0.2)", color: C.cyan, fontSize: 11, fontWeight: 700, letterSpacing: "1px", padding: "3px 10px", borderRadius: 20, border: "1px solid rgba(0,170,223,0.3)" }}>
                {job.levelLabel.toUpperCase()} · {job.grade}
              </div>
            </div>
            <h2 style={{ color: "#fff", fontSize: 24, fontWeight: 800, marginBottom: 6, lineHeight: 1.2 }}>{job.title}</h2>
            <p style={{ color: "rgba(255,255,255,0.55)", fontSize: 14 }}>{job.department} · {job.type}</p>
          </div>
          <button className="apply-btn" onClick={scrollToApply}>Apply Now →</button>
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: "1.25rem", flexWrap: "wrap" }}>
          {[`📍 ${job.location}`, `📋 ${job.grade}`, `💼 ${job.type}`].map(t => (
            <span key={t} style={{ background: "rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.65)", fontSize: 12, padding: "4px 12px", borderRadius: 20, border: "1px solid rgba(255,255,255,0.1)" }}>{t}</span>
          ))}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: "1.5rem" }}>
        {[
          { label: "Ref Number", value: job.ref, mono: true },
          { label: "Vacancies", value: job.vacancies },
          { label: "Closing Date", value: job.closing, urgent: job.closingSoon },
          { label: "Salary Scale", value: job.salary, small: true },
        ].map(({ label, value, mono, urgent, small }) => (
          <div className="stat-card" key={label}>
            <div style={{ fontSize: 11, fontWeight: 600, color: C.gray, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6 }}>{label}</div>
            <div style={{ fontSize: mono || small ? 11 : 22, fontWeight: 700, color: urgent ? C.danger : C.navy, fontFamily: mono ? "monospace" : "inherit", wordBreak: "break-all", lineHeight: 1.2 }}>{value}</div>
            {urgent && <div style={{ fontSize: 11, color: C.danger, marginTop: 4, fontWeight: 600 }}>⚠ Closing soon</div>}
          </div>
        ))}
      </div>

      <div style={{ display: "flex", gap: 4, marginBottom: "1.5rem", background: C.grayUltra, borderRadius: 10, padding: 4 }}>
        {[["details", "Job Details"], ["apply", "Apply Now"]].map(([key, label]) => (
          <button key={key} onClick={() => setTab(key)} style={{
            flex: 1, padding: "10px 0", background: tab === key ? "#fff" : "transparent", border: "none",
            borderRadius: 8, fontSize: 14, fontWeight: tab === key ? 600 : 400,
            color: tab === key ? C.cyan : C.gray, cursor: "pointer", transition: "all 0.2s",
            boxShadow: tab === key ? "0 1px 4px rgba(0,0,0,0.08)" : "none", fontFamily: "'Outfit',sans-serif",
          }}>{label}</button>
        ))}
      </div>

      {tab === "details" && (
        <div style={{ animation: "fadeIn 0.25s ease both" }}>
          <div style={{ background: "#fff", border: `1px solid ${C.grayLight}`, borderRadius: 16, padding: "1.75rem", marginBottom: "1rem" }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, color: C.navy, marginBottom: "1.25rem", display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ color: C.cyan }}>01</span> Duties & Responsibilities
            </h3>
            {job.duties.map((d, i) => (
              <div key={i} style={{ display: "flex", gap: 12, marginBottom: 12, fontSize: 14, color: "#374151", lineHeight: 1.65 }}>
                <div style={{ width: 24, height: 24, borderRadius: 6, background: C.cyanLight, color: C.cyan, fontSize: 11, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1 }}>{i + 1}</div>
                <div>{d}</div>
              </div>
            ))}
          </div>
          <div style={{ background: "#fff", border: `1px solid ${C.grayLight}`, borderRadius: 16, padding: "1.75rem" }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, color: C.navy, marginBottom: "1.25rem", display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ color: C.cyan }}>02</span> Requirements for Appointment
            </h3>
            {job.requirements.map((r, i) => (
              <div key={i} style={{ display: "flex", gap: 12, marginBottom: 12, fontSize: 14, color: "#374151", lineHeight: 1.65 }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: C.cyan, flexShrink: 0, marginTop: 8 }} />
                <div>{r}</div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: "1.25rem", textAlign: "center" }}>
            <button className="apply-btn" onClick={scrollToApply} style={{ padding: "14px 48px", fontSize: 15 }}>Apply for this Position →</button>
          </div>
        </div>
      )}

      {tab === "apply" && (
        <div ref={applyRef} style={{ animation: "fadeIn 0.25s ease both" }}>
          <ApplyForm job={job} />
        </div>
      )}
    </div>
  );
}

export default function DHARecruitmentPortal() {
  const [activeId, setActiveId] = useState(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const s = document.createElement("style");
    s.textContent = globalCSS;
    document.head.appendChild(s);
    return () => document.head.removeChild(s);
  }, []);

  const filtered = JOBS.filter(j =>
    j.title.toLowerCase().includes(search.toLowerCase()) ||
    j.ref.toLowerCase().includes(search.toLowerCase()) ||
    j.grade.toLowerCase().includes(search.toLowerCase())
  );
  const activeJob = JOBS.find(j => j.id === activeId);

  return (
    <>
      <FaviconInjector />
      <div style={{ minHeight: "100vh", background: C.offWhite, display: "flex", flexDirection: "column" }}>
        <HeroSection jobCount={JOBS.length} />

        <div style={{ display: "grid", gridTemplateColumns: "360px 1fr", flex: 1, minHeight: "calc(100vh - 500px)" }}>
          <div style={{ background: "#fff", borderRight: `1px solid ${C.grayLight}`, display: "flex", flexDirection: "column" }}>
            <div style={{ padding: "1.25rem 1.5rem", borderBottom: `1px solid ${C.grayLight}` }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: C.gray, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 10 }}>
                {filtered.length} Open Vacancies
              </div>
              <div style={{ position: "relative" }}>
                <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: C.gray, fontSize: 16, pointerEvents: "none" }}>⌕</span>
                <input className="search-input" type="text" placeholder="Search title, ref or grade..."
                  value={search} onChange={e => setSearch(e.target.value)} />
              </div>
            </div>

            <div style={{ overflowY: "auto", flex: 1 }}>
              {filtered.map((j, idx) => (
                <div key={j.id}
                  className={`job-card-item${activeId === j.id ? " active" : ""}`}
                  onClick={() => setActiveId(j.id)}
                  style={{ padding: "1.1rem 1.5rem", borderBottom: `1px solid ${C.grayUltra}`, animation: `slideRight 0.3s ease both ${idx * 0.07}s` }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8, marginBottom: 6 }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: C.navy, lineHeight: 1.3 }}>{j.title}</div>
                    <div style={{ fontSize: 11, padding: "2px 9px", borderRadius: 20, fontWeight: 600, background: levelMeta[j.level].bg, color: levelMeta[j.level].color, border: `1px solid ${levelMeta[j.level].border}`, whiteSpace: "nowrap", flexShrink: 0 }}>{j.grade}</div>
                  </div>
                  <div style={{ fontSize: 12, color: C.gray, marginBottom: 4 }}>{j.department}</div>
                  <div style={{ fontSize: 11, color: C.textMuted, marginBottom: 8, fontFamily: "monospace" }}>{j.ref}</div>
                  <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                    <span style={{ fontSize: 11, color: C.gray }}>👥 {j.vacancies} post{j.vacancies > 1 ? "s" : ""}</span>
                    <span style={{ fontSize: 11, color: j.closingSoon ? C.danger : C.gray, fontWeight: j.closingSoon ? 700 : 400 }}>🗓 {j.closing}</span>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ padding: "1rem 1.5rem", borderTop: `1px solid ${C.grayLight}`, background: C.navy }}>
              <img src={dhaLogo} alt="DHA" style={{ height: 28, objectFit: "contain" }} />
              <p style={{ fontSize: 11, color: "rgba(255,255,255,0.35)", marginTop: 6 }}>© 2026 Digital Health Agency, Kenya</p>
            </div>
          </div>

          <div style={{ overflowY: "auto", background: C.offWhite }}>
            {activeJob ? (
              <DetailPanel key={activeJob.id} job={activeJob} />
            ) : (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", color: C.gray, padding: "4rem 2rem", textAlign: "center" }}>
                <img src={dhaLogo} alt="DHA" style={{ height: 80, objectFit: "contain", opacity: 0.3, marginBottom: "1.5rem" }} />
                <p style={{ fontSize: 16, fontWeight: 600, color: C.textMuted, marginBottom: 8 }}>Select a vacancy to get started</p>
                <p style={{ fontSize: 14, color: C.gray }}>Browse {JOBS.length} open positions on the left</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
