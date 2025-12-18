import React, { useEffect, useMemo, useRef, useState } from "react";
import SimpleBar from "simplebar-react";
import "simplebar-react/dist/simplebar.min.css";
import Chart from "chart.js/auto";
import "./styles.css";
import {
  TestLogo,
  HomeIcon,
  GroupIcon,
  CalendarIcon,
  ChatIcon,
  CreditCardIcon,
  SettingsIcon,
  MoreVertIcon,
  DoctorAvatar,
  SearchIcon,
  DownloadIcon,
  FemaleIcon,
  PhoneIcon,
  InsuranceIcon,
  RespiratoryIcon,
  TemperatureIcon,
  HeartBPM,
  ArrowUpFilled,
  ArrowDownFilled,
} from "./img";

const API_URL = "https://fedskillstest.coalitiontechnologies.workers.dev";
const USERNAME = "coalition";
const PASSWORD = "skills-test";

const monthOrder = {
  January: 1,
  February: 2,
  March: 3,
  April: 4,
  May: 5,
  June: 6,
  July: 7,
  August: 8,
  September: 9,
  October: 10,
  November: 11,
  December: 12,
};

const authHeader = () => "Basic " + btoa(`${USERNAME}:${PASSWORD}`);

const formatDOB = (iso) =>
  new Date(iso).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

function sortHistoryDesc(history = []) {
  return [...history].sort((a, b) => {
    const ay = a.year ?? 0,
      by = b.year ?? 0;
    const am = monthOrder[a.month] ?? 0;
    const bm = monthOrder[b.month] ?? 0;
    return by * 100 + bm - (ay * 100 + am);
  });
}
function takeLast6MonthsAsc(history = []) {
  return sortHistoryDesc(history).slice(0, 6).reverse();
}

export default function App() {
  const [allPatients, setAllPatients] = useState([]);
  const [jessica, setJessica] = useState(null);
  const [err, setErr] = useState("");

  const chartCanvasRef = useRef(null);
  const chartRef = useRef(null);

  useEffect(() => {
    (async () => {
      try {
        setErr("");
        const res = await fetch(API_URL, {
          headers: { Authorization: authHeader() },
        });
        if (!res.ok) throw new Error(`API error: ${res.status}`);

        const data = await res.json();
        setAllPatients(data);

        const jt = data.find((p) => p.name === "Jessica Taylor");
        if (!jt) throw new Error("Jessica Taylor not found.");
        setJessica(jt);
      } catch (e) {
        setErr(e.message || "Failed to load.");
      }
    })();
  }, []);

  const history6 = useMemo(
    () => takeLast6MonthsAsc(jessica?.diagnosis_history || []),
    [jessica]
  );

  const latest = useMemo(
    () => sortHistoryDesc(jessica?.diagnosis_history || [])[0],
    [jessica]
  );

  useEffect(() => {
    if (!history6.length || !chartCanvasRef.current) return;

    const labels = history6.map(
      (h) => `${(h.month || "").slice(0, 3)} ${h.year}`
    );
    const systolic = history6.map(
      (h) => h?.blood_pressure?.systolic?.value ?? null
    );
    const diastolic = history6.map(
      (h) => h?.blood_pressure?.diastolic?.value ?? null
    );

    if (chartRef.current) {
      chartRef.current.destroy();
      chartRef.current = null;
    }

    chartRef.current = new Chart(chartCanvasRef.current, {
      type: "line",
      data: {
        labels,
        datasets: [
          {
            label: "Systolic",
            data: systolic,
            borderColor: "#C26EB4",
            backgroundColor: "#C26EB4",
            tension: 0.35,
            pointRadius: 4,
            pointHoverRadius: 4,
            borderWidth: 2,
            fill: false,
          },
          {
            label: "Diastolic",
            data: diastolic,
            borderColor: "#7E6CAB",
            backgroundColor: "#7E6CAB",
            tension: 0.35,
            pointRadius: 4,
            pointHoverRadius: 4,
            borderWidth: 2,
            fill: false,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { enabled: true },
        },
        layout: { padding: { left: 6, right: 10, top: 6, bottom: 0 } },
        scales: {
          y: {
            suggestedMin: 60,
            suggestedMax: 180,
            grid: { color: "rgba(0,0,0,0.08)" },
            ticks: { color: "rgba(0,0,0,0.55)", maxTicksLimit: 6 },
            border: { display: false },
          },
          x: {
            grid: { display: false },
            ticks: { color: "rgba(0,0,0,0.55)" },
            border: { display: false },
          },
        },
      },
    });

    return () => chartRef.current?.destroy();
  }, [history6]);

  const getLevelArrow = (level) => {
    if (!level) return null;

    if (level.toLowerCase().includes("higher")) {
      return ArrowUpFilled;
    }

    if (level.toLowerCase().includes("lower")) {
      return ArrowDownFilled;
    }

    return null;
  };

  return (
    <div className="tc-page">
      <header className="tc-topbar">
        <div className="tc-topbar-inner">
          <div className="tc-brand">
            <img src={TestLogo} alt="Tech.Care" />
          </div>

          <nav className="tc-nav">
            <span className="tc-nav-item">
              <img src={HomeIcon} className="tc-nav-icon" alt="" />
              Overview
            </span>

            <span className="tc-nav-item active">
              <img src={GroupIcon} className="tc-nav-icon" alt="" />
              Patients
            </span>

            <span className="tc-nav-item">
              <img src={CalendarIcon} className="tc-nav-icon" alt="" />
              Schedule
            </span>

            <span className="tc-nav-item">
              <img src={ChatIcon} className="tc-nav-icon" alt="" />
              Message
            </span>

            <span className="tc-nav-item">
              <img src={CreditCardIcon} className="tc-nav-icon" alt="" />
              Transactions
            </span>
          </nav>

          <div className="tc-doctor">
            <img src={DoctorAvatar} alt="Doctor" className="tc-doctor-avatar" />
            <div className="tc-doctor-meta">
              <div className="tc-doctor-name">Dr. Jose Simmons</div>
              <div className="tc-doctor-role">General Practitioner</div>
            </div>
            <div className="tc-doctor-actions">
              <button className="tc-header-icon-btn" type="button">
                <img src={SettingsIcon} alt="Settings" />
              </button>
              <button className="tc-header-icon-btn" type="button">
                <img src={MoreVertIcon} alt="More" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="container-fluid tc-main">
        {err && <div className="alert alert-danger">{err}</div>}

        <div className="row g-3 tc-grid">
          <aside className="col-12 col-lg-3 d-flex flex-column tc-col-left">
            <div className="tc-card tc-fill">
              <div className="tc-card-title-row">
                <h5 className="m-0">Patients</h5>
                <img src={SearchIcon} alt="Search" className="tc-search-icon" />
              </div>

              <SimpleBar className="tc-patients-expand">
                {allPatients.map((p) => (
                  <div
                    key={p.name}
                    className={`tc-patient-row ${
                      p.name === "Jessica Taylor" ? "active" : ""
                    }`}
                  >
                    <div className="tc-patient-avatar">
                      <img src={p.profile_picture} alt="" />
                    </div>
                    <div className="flex-grow-1">
                      <div className="tc-patient-name">{p.name}</div>
                      <div className="tc-muted small">
                        {p.gender}, {p.age}
                      </div>
                    </div>
                    <div className="tc-muted">⋯</div>
                  </div>
                ))}
              </SimpleBar>
            </div>
          </aside>

          <section className="col-12 col-lg-6 d-flex flex-column tc-center-col">
            <div className="tc-card tc-diagnostic-card tc-dh-card">
              <div className="tc-card-title-row">
                <h5 className="m-0">Diagnosis History</h5>
              </div>

              <div className="tc-bpPanel">
                <div className="tc-bpPanel-head">
                  <div className="tc-bpTitle">Blood Pressure</div>
                  <div className="tc-bpRange">
                    Last 6 months <span className="tc-muted">˅</span>
                  </div>
                </div>

                <div className="tc-bpPanel-body">
                  <div className="tc-bpChart">
                    <div className="tc-chartWrap">
                      <canvas ref={chartCanvasRef}></canvas>
                    </div>
                  </div>

                  <div className="tc-bpSummary">
                    <div className="tc-bpItem">
                      <div className="tc-bpDotRow">
                        <span className="tc-dot tc-dot-sys" />
                        <span className="tc-bpLabel">Systolic</span>
                      </div>
                      <div className="tc-bpValue">
                        {latest?.blood_pressure?.systolic?.value ?? "--"}
                      </div>
                      <div className="tc-bpLevel tc-muted">
                        {getLevelArrow(
                          latest?.blood_pressure?.systolic?.levels
                        ) && (
                          <img
                            src={getLevelArrow(
                              latest?.blood_pressure?.systolic?.levels
                            )}
                            alt=""
                            className="tc-levelIcon"
                          />
                        )}
                        {latest?.blood_pressure?.systolic?.levels ?? "--"}
                      </div>
                    </div>

                    <div className="tc-bpDivider" />

                    <div className="tc-bpItem">
                      <div className="tc-bpDotRow">
                        <span className="tc-dot tc-dot-dia" />
                        <span className="tc-bpLabel">Diastolic</span>
                      </div>
                      <div className="tc-bpValue">
                        {latest?.blood_pressure?.diastolic?.value ?? "--"}
                      </div>
                      <div className="tc-bpLevel tc-muted">
                        {getLevelArrow(
                          latest?.blood_pressure?.diastolic?.levels
                        ) && (
                          <img
                            src={getLevelArrow(
                              latest?.blood_pressure?.diastolic?.levels
                            )}
                            alt=""
                            className="tc-levelIcon"
                          />
                        )}
                        {latest?.blood_pressure?.diastolic?.levels ?? "--"}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="row g-3 mt-3">
                <div className="col-12 col-md-4">
                  <div className="tc-miniCard tc-respCard">
                    <img src={RespiratoryIcon} alt="" className="tc-miniIcon" />
                    <div className="tc-miniLabel">Respiratory Rate</div>
                    <div className="tc-miniValue">
                      {latest?.respiratory_rate?.value
                        ? `${latest.respiratory_rate.value} bpm`
                        : "--"}
                    </div>
                    <div className="tc-muted small">
                      {latest?.respiratory_rate?.levels ?? "--"}
                    </div>
                  </div>
                </div>

                <div className="col-12 col-md-4">
                  <div className="tc-miniCard tc-tempCard">
                    <img src={TemperatureIcon} alt="" className="tc-miniIcon" />
                    <div className="tc-miniLabel">Temperature</div>
                    <div className="tc-miniValue">
                      {latest?.temperature?.value
                        ? `${latest.temperature.value}°F`
                        : "--"}
                    </div>
                    <div className="tc-muted small">
                      {latest?.temperature?.levels ?? "--"}
                    </div>
                  </div>
                </div>

                <div className="col-12 col-md-4">
                  <div className="tc-miniCard tc-heartCard">
                    <img src={HeartBPM} alt="" className="tc-miniIcon" />
                    <div className="tc-miniLabel">Heart Rate</div>
                    <div className="tc-miniValue">
                      {latest?.heart_rate?.value
                        ? `${latest.heart_rate.value} bpm`
                        : "--"}
                    </div>
                    <div className="tc-muted small">
                      {getLevelArrow(latest?.heart_rate?.levels) && (
                        <img
                          src={getLevelArrow(latest?.heart_rate?.levels)}
                          alt=""
                          className="tc-levelIcon"
                        />
                      )}
                      {latest?.heart_rate?.levels ?? "--"}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="tc-card tc-diagnostic-card tc-dl-card">
              <h5 className="mb-3">Diagnostic List</h5>

              <table className="table align-middle tc-table mb-0">
                <thead>
                  <tr>
                    <th>Problem/Diagnosis</th>
                    <th>Description</th>
                    <th>Status</th>
                  </tr>
                </thead>
              </table>

              <SimpleBar className="tc-diagnostic-scroll">
                <table className="table align-middle tc-table mb-0">
                  <tbody>
                    {(jessica?.diagnostic_list || []).map((d, idx) => (
                      <tr key={idx}>
                        <td className="tc-td-plain">{d.name}</td>
                        <td className="tc-muted">{d.description}</td>
                        <td className="tc-status">{d.status}</td>
                      </tr>
                    ))}

                    {!jessica && (
                      <tr>
                        <td colSpan="3" className="tc-muted">
                          Loading...
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </SimpleBar>
            </div>
          </section>

          <aside className="col-12 col-lg-3 d-flex flex-column tc-col-right">
            <div className="tc-card text-center tc-profile-card">
              <img
                className="tc-profile-img"
                src={jessica?.profile_picture || ""}
                alt=""
              />
              <h5 className="mt-3 mb-0">{jessica?.name || "—"}</h5>

              <div className="mt-3 text-start">
                <div className="tc-infoRow">
                  <img className="tc-infoIcon" src={CalendarIcon} alt="" />
                  <div>
                    <div className="tc-infoKey">Date Of Birth</div>
                    <div className="tc-infoVal">
                      {jessica?.date_of_birth
                        ? formatDOB(jessica.date_of_birth)
                        : "—"}
                    </div>
                  </div>
                </div>

                <div className="tc-infoRow">
                  <img className="tc-infoIcon" src={FemaleIcon} alt="" />
                  <div>
                    <div className="tc-infoKey">Gender</div>
                    <div className="tc-infoVal">{jessica?.gender || "—"}</div>
                  </div>
                </div>

                <div className="tc-infoRow">
                  <img className="tc-infoIcon" src={PhoneIcon} alt="" />
                  <div>
                    <div className="tc-infoKey">Contact Info.</div>
                    <div className="tc-infoVal">
                      {jessica?.phone_number || "—"}
                    </div>
                  </div>
                </div>

                <div className="tc-infoRow">
                  <img className="tc-infoIcon" src={PhoneIcon} alt="" />
                  <div>
                    <div className="tc-infoKey">Emergency Contacts</div>
                    <div className="tc-infoVal">
                      {jessica?.emergency_contact || "—"}
                    </div>
                  </div>
                </div>

                <div className="tc-infoRow">
                  <img className="tc-infoIcon" src={InsuranceIcon} alt="" />
                  <div>
                    <div className="tc-infoKey">Insurance Provider</div>
                    <div className="tc-infoVal">
                      {jessica?.insurance_type || "—"}
                    </div>
                  </div>
                </div>
              </div>

              <button className="tc-btn w-100 mt-3" type="button">
                Show All Information
              </button>
            </div>

            <div className="tc-card tc-lab-card">
              <h5 className="mb-3">Lab Results</h5>

              <SimpleBar className="tc-lab-scroll">
                <div className="tc-labList">
                  {(jessica?.lab_results || []).map((name, idx) => (
                    <button
                      key={idx}
                      className={`tc-labRow ${
                        name === "CT Scans" ? "active" : ""
                      }`}
                      type="button"
                    >
                      <span>{name}</span>
                      <img
                        src={DownloadIcon}
                        alt=""
                        className="tc-downloadIcon"
                      />
                    </button>
                  ))}

                  {!jessica && <div className="tc-muted">Loading...</div>}
                </div>
              </SimpleBar>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
