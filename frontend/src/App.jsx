import { useEffect, useState } from 'react'
import { api } from './api'

const sessionKey = 'mnp-session'

const emptyRegisterForm = {
  name: '',
  mobile_number: '',
  password: '',
  role: 'customer',
}

const emptyLoginForm = {
  mobile_number: '',
  password: '',
}

const emptyPortForm = {
  mobile_number: '',
  current_operator: '',
  target_operator: '',
}

const emptyOperatorForm = {
  name: '',
  circle: '',
}

const emptyDocumentForm = {
  type: 'aadhaar',
  file_url: '',
}

const emptyOtpForm = {
  mobile_number: '',
  otp: '',
}

function App() {
  const [session, setSession] = useState(() => {
    const saved = localStorage.getItem(sessionKey)
    return saved ? JSON.parse(saved) : null
  })
  const [authMode, setAuthMode] = useState('login')
  const [registerForm, setRegisterForm] = useState(emptyRegisterForm)
  const [loginForm, setLoginForm] = useState(emptyLoginForm)
  const [portForm, setPortForm] = useState(emptyPortForm)
  const [operatorForm, setOperatorForm] = useState(emptyOperatorForm)
  const [documentForm, setDocumentForm] = useState(emptyDocumentForm)
  const [otpForm, setOtpForm] = useState(emptyOtpForm)
  const [operators, setOperators] = useState([])
  const [requests, setRequests] = useState([])
  const [documents, setDocuments] = useState([])
  const [reports, setReports] = useState(null)
  const [lookupUserId, setLookupUserId] = useState('')
  const [lookupDocuments, setLookupDocuments] = useState([])
  const [banner, setBanner] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const sessionToken = session?.token

  useEffect(() => {
    if (!sessionToken) {
      loadOperators()
      return
    }

    loadDashboard(session)
  }, [sessionToken])

  async function loadOperators() {
    try {
      const data = await api.getOperators()
      setOperators(data)
    } catch (err) {
      setError(err.message)
    }
  }

  async function loadDashboard(activeSession = session) {
    if (!activeSession?.token) {
      return
    }

    setError('')

    try {
      const [profile, operatorList] = await Promise.all([
        api.me(activeSession.token),
        api.getOperators(),
      ])

      const nextSession = { ...activeSession, user: profile }
      const currentSerialized = JSON.stringify(activeSession?.user || null)
      const nextSerialized = JSON.stringify(profile)
      if (currentSerialized !== nextSerialized) {
        setSession(nextSession)
        localStorage.setItem(sessionKey, JSON.stringify(nextSession))
      }
      setOperators(operatorList)

      if (profile.role === 'customer') {
        const [myRequests, myDocuments] = await Promise.all([
          api.getMyRequests(activeSession.token),
          api.getMyDocuments(activeSession.token),
        ])
        setRequests(myRequests)
        setDocuments(myDocuments)
        setReports(null)
      }

      if (profile.role === 'agent') {
        const reviewRequests = await api.getReviewRequests(activeSession.token)
        setRequests(reviewRequests)
        setDocuments([])
        setReports(null)
      }

      if (profile.role === 'admin') {
        const [allRequests, summary] = await Promise.all([
          api.getAllRequests(activeSession.token),
          api.getReports(activeSession.token),
        ])
        setRequests(allRequests)
        setReports(summary)
        setDocuments([])
      }
    } catch (err) {
      setError(err.message)
    }
  }

  function persistSession(nextSession) {
    setSession(nextSession)
    localStorage.setItem(sessionKey, JSON.stringify(nextSession))
  }

  async function handleRegister(event) {
    event.preventDefault()
    setLoading(true)
    setError('')
    setBanner('')

    try {
      await api.register(registerForm)
      setBanner('Account created. You can sign in now.')
      setRegisterForm(emptyRegisterForm)
      setAuthMode('login')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleLogin(event) {
    event.preventDefault()
    setLoading(true)
    setError('')
    setBanner('')

    try {
      const tokenData = await api.login(loginForm)
      const profile = await api.me(tokenData.access_token)
      const nextSession = {
        token: tokenData.access_token,
        tokenType: tokenData.token_type,
        user: profile,
      }
      persistSession(nextSession)
      setBanner(`Signed in as ${profile.role}.`)
      setLoginForm(emptyLoginForm)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleCreatePortRequest(event) {
    event.preventDefault()
    setLoading(true)
    setError('')
    setBanner('')

    try {
      const result = await api.createPortRequest(session.token, portForm)
      setBanner(`Port request created with ID ${result.request_id}.`)
      setPortForm(emptyPortForm)
      await loadDashboard()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleUploadDocument(event) {
    event.preventDefault()
    setLoading(true)
    setError('')
    setBanner('')

    try {
      const result = await api.uploadDocument(session.token, documentForm)
      setBanner(`Document saved with ID ${result.document_id}.`)
      setDocumentForm(emptyDocumentForm)
      await loadDashboard()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleCreateOperator(event) {
    event.preventDefault()
    setLoading(true)
    setError('')
    setBanner('')

    try {
      const result = await api.createOperator(session.token, operatorForm)
      setBanner(`Operator created with ID ${result.operator_id}.`)
      setOperatorForm(emptyOperatorForm)
      await loadDashboard()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleOtpSend(event) {
    event.preventDefault()
    setLoading(true)
    setError('')
    setBanner('')

    try {
      const result = await api.sendOtp({ mobile_number: otpForm.mobile_number })
      setBanner(`OTP sent. Demo OTP: ${result.otp}`)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleOtpVerify(event) {
    event.preventDefault()
    setLoading(true)
    setError('')
    setBanner('')

    try {
      const result = await api.verifyOtp(otpForm)
      setBanner(result.message)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleAgentVerification(requestId) {
    setLoading(true)
    setError('')
    setBanner('')

    try {
      const result = await api.verifyRequest(session.token, requestId)
      setBanner(result.message)
      await loadDashboard()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleAdminDecision(requestId, action) {
    setLoading(true)
    setError('')
    setBanner('')

    try {
      const result =
        action === 'approve'
          ? await api.approveRequest(session.token, requestId)
          : await api.rejectRequest(session.token, requestId)
      setBanner(result.message)
      await loadDashboard()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleLookupDocuments(event) {
    event.preventDefault()
    setLoading(true)
    setError('')
    setBanner('')

    try {
      const result = await api.getUserDocuments(session.token, lookupUserId)
      setLookupDocuments(result)
      setBanner(`Loaded ${result.length} documents for user ${lookupUserId}.`)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  function handleLogout() {
    setSession(null)
    setRequests([])
    setDocuments([])
    setReports(null)
    setLookupDocuments([])
    setBanner('Session cleared.')
    setError('')
    localStorage.removeItem(sessionKey)
  }

  const role = session?.user?.role

  return (
    <div className="shell">
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">Telecom Number Portability</span>
          <h1>Move numbers without losing the plot.</h1>
          <p>
            A role-based operations portal for customer onboarding, OTP validation,
            document review, operator management, and port approval.
          </p>
        </div>
        <div className="hero-card">
          <div className="metric">
            <strong>{operators.length}</strong>
            <span>Operators available</span>
          </div>
          <div className="metric">
            <strong>{requests.length}</strong>
            <span>Requests in view</span>
          </div>
          <div className="metric accent">
            <strong>{role || 'guest'}</strong>
            <span>Current portal mode</span>
          </div>
        </div>
      </section>

      {banner ? <div className="banner success">{banner}</div> : null}
      {error ? <div className="banner error">{error}</div> : null}

      {!session ? (
        <div className="grid two-up">
          <section className="panel auth-panel">
            <div className="panel-header">
              <h2>Access portal</h2>
              <div className="segmented">
                <button
                  className={authMode === 'login' ? 'active' : ''}
                  onClick={() => setAuthMode('login')}
                  type="button"
                >
                  Sign in
                </button>
                <button
                  className={authMode === 'register' ? 'active' : ''}
                  onClick={() => setAuthMode('register')}
                  type="button"
                >
                  Create account
                </button>
              </div>
            </div>

            {authMode === 'login' ? (
              <form className="form-grid" onSubmit={handleLogin}>
                <label>
                  Mobile number
                  <input
                    value={loginForm.mobile_number}
                    onChange={(event) =>
                      setLoginForm({ ...loginForm, mobile_number: event.target.value })
                    }
                    required
                  />
                </label>
                <label>
                  Password
                  <input
                    type="password"
                    value={loginForm.password}
                    onChange={(event) =>
                      setLoginForm({ ...loginForm, password: event.target.value })
                    }
                    required
                  />
                </label>
                <button className="primary" disabled={loading} type="submit">
                  {loading ? 'Signing in...' : 'Sign in'}
                </button>
              </form>
            ) : (
              <form className="form-grid" onSubmit={handleRegister}>
                <label>
                  Full name
                  <input
                    value={registerForm.name}
                    onChange={(event) =>
                      setRegisterForm({ ...registerForm, name: event.target.value })
                    }
                    required
                  />
                </label>
                <label>
                  Mobile number
                  <input
                    value={registerForm.mobile_number}
                    onChange={(event) =>
                      setRegisterForm({
                        ...registerForm,
                        mobile_number: event.target.value,
                      })
                    }
                    required
                  />
                </label>
                <label>
                  Password
                  <input
                    type="password"
                    value={registerForm.password}
                    onChange={(event) =>
                      setRegisterForm({ ...registerForm, password: event.target.value })
                    }
                    required
                  />
                </label>
                <label>
                  Role
                  <select
                    value={registerForm.role}
                    onChange={(event) =>
                      setRegisterForm({ ...registerForm, role: event.target.value })
                    }
                  >
                    <option value="customer">Customer</option>
                    <option value="agent">Agent</option>
                    <option value="admin">Admin</option>
                  </select>
                </label>
                <button className="primary" disabled={loading} type="submit">
                  {loading ? 'Creating...' : 'Create account'}
                </button>
              </form>
            )}
          </section>

          <section className="panel">
            <div className="panel-header">
              <h2>Operators</h2>
              <span className="hint">Public list from the backend</span>
            </div>
            <div className="operator-list">
              {operators.length ? (
                operators.map((operator) => (
                  <article className="operator-card" key={operator._id || operator.id}>
                    <h3>{operator.name}</h3>
                    <p>{operator.circle}</p>
                  </article>
                ))
              ) : (
                <p className="empty">No operators yet.</p>
              )}
            </div>
          </section>
        </div>
      ) : (
        <>
          <section className="panel status-bar">
            <div>
              <span className="eyebrow">Signed in</span>
              <h2>{session.user.mobile}</h2>
              <p>{session.user.role} dashboard</p>
            </div>
            <div className="status-actions">
              <button className="ghost" onClick={() => loadDashboard()} type="button">
                Refresh data
              </button>
              <button className="primary" onClick={handleLogout} type="button">
                Log out
              </button>
            </div>
          </section>

          <div className="grid two-up">
            <section className="panel">
              <div className="panel-header">
                <h2>OTP tools</h2>
                <span className="hint">Shared test flow</span>
              </div>
              <form className="form-grid compact" onSubmit={handleOtpSend}>
                <label>
                  Mobile number
                  <input
                    value={otpForm.mobile_number}
                    onChange={(event) =>
                      setOtpForm({ ...otpForm, mobile_number: event.target.value })
                    }
                    required
                  />
                </label>
                <button className="secondary" disabled={loading} type="submit">
                  Send OTP
                </button>
              </form>
              <form className="form-grid compact" onSubmit={handleOtpVerify}>
                <label>
                  OTP
                  <input
                    value={otpForm.otp}
                    onChange={(event) =>
                      setOtpForm({ ...otpForm, otp: event.target.value })
                    }
                    required
                  />
                </label>
                <button className="secondary" disabled={loading} type="submit">
                  Verify OTP
                </button>
              </form>
            </section>

            <section className="panel">
              <div className="panel-header">
                <h2>Operator coverage</h2>
                <span className="hint">Live backend data</span>
              </div>
              <div className="operator-list">
                {operators.length ? (
                  operators.map((operator) => (
                    <article className="operator-card" key={operator._id || operator.id}>
                      <h3>{operator.name}</h3>
                      <p>{operator.circle}</p>
                    </article>
                  ))
                ) : (
                  <p className="empty">No operators yet.</p>
                )}
              </div>
            </section>
          </div>

          {role === 'customer' ? (
            <div className="grid two-up">
              <section className="panel">
                <div className="panel-header">
                  <h2>Create port request</h2>
                  <span className="hint">Customer action</span>
                </div>
                <form className="form-grid" onSubmit={handleCreatePortRequest}>
                  <label>
                    Mobile number
                    <input
                      value={portForm.mobile_number}
                      onChange={(event) =>
                        setPortForm({ ...portForm, mobile_number: event.target.value })
                      }
                      required
                    />
                  </label>
                  <label>
                    Current operator
                    <input
                      value={portForm.current_operator}
                      onChange={(event) =>
                        setPortForm({
                          ...portForm,
                          current_operator: event.target.value,
                        })
                      }
                      required
                    />
                  </label>
                  <label>
                    Target operator
                    <input
                      value={portForm.target_operator}
                      onChange={(event) =>
                        setPortForm({
                          ...portForm,
                          target_operator: event.target.value,
                        })
                      }
                      required
                    />
                  </label>
                  <button className="primary" disabled={loading} type="submit">
                    Submit request
                  </button>
                </form>
              </section>

              <section className="panel">
                <div className="panel-header">
                  <h2>Upload document</h2>
                  <span className="hint">Metadata only in current API</span>
                </div>
                <form className="form-grid" onSubmit={handleUploadDocument}>
                  <label>
                    Document type
                    <select
                      value={documentForm.type}
                      onChange={(event) =>
                        setDocumentForm({ ...documentForm, type: event.target.value })
                      }
                    >
                      <option value="aadhaar">Aadhaar</option>
                      <option value="id_proof">ID Proof</option>
                    </select>
                  </label>
                  <label>
                    File URL
                    <input
                      value={documentForm.file_url}
                      onChange={(event) =>
                        setDocumentForm({ ...documentForm, file_url: event.target.value })
                      }
                      placeholder="https://example.com/document.pdf"
                      required
                    />
                  </label>
                  <button className="primary" disabled={loading} type="submit">
                    Save document
                  </button>
                </form>
              </section>

              <section className="panel">
                <div className="panel-header">
                  <h2>My requests</h2>
                  <span className="hint">Status timeline</span>
                </div>
                <DataTable
                  columns={['Mobile', 'Current', 'Target', 'Status']}
                  rows={requests.map((request) => [
                    request.mobile_number,
                    request.current_operator,
                    request.target_operator,
                    request.status,
                  ])}
                  emptyText="No port requests yet."
                />
              </section>

              <section className="panel">
                <div className="panel-header">
                  <h2>My documents</h2>
                  <span className="hint">Uploaded links</span>
                </div>
                <DataTable
                  columns={['Type', 'File URL']}
                  rows={documents.map((doc) => [
                    doc.type,
                    <a href={doc.file_url} key={doc._id || doc.id} rel="noreferrer" target="_blank">
                      Open file
                    </a>,
                  ])}
                  emptyText="No documents uploaded yet."
                />
              </section>
            </div>
          ) : null}

          {role === 'agent' ? (
            <div className="grid two-up">
              <section className="panel wide">
                <div className="panel-header">
                  <h2>Requests for review</h2>
                  <span className="hint">Verify after document checks</span>
                </div>
                <div className="stack-list">
                  {requests.length ? (
                    requests.map((request) => (
                      <article className="request-card" key={request._id || request.id}>
                        <div>
                          <h3>{request.mobile_number}</h3>
                          <p>
                            {request.current_operator} to {request.target_operator}
                          </p>
                          <small>
                            User ID: {request.user_id} | Status: {request.status}
                          </small>
                        </div>
                        <button
                          className="primary"
                          disabled={loading || request.status === 'verified'}
                          onClick={() => handleAgentVerification(request._id || request.id)}
                          type="button"
                        >
                          Mark verified
                        </button>
                      </article>
                    ))
                  ) : (
                    <p className="empty">No requests available for review.</p>
                  )}
                </div>
              </section>

              <section className="panel">
                <div className="panel-header">
                  <h2>Customer documents</h2>
                  <span className="hint">Fetch by user ID</span>
                </div>
                <form className="form-grid" onSubmit={handleLookupDocuments}>
                  <label>
                    User ID
                    <input
                      value={lookupUserId}
                      onChange={(event) => setLookupUserId(event.target.value)}
                      required
                    />
                  </label>
                  <button className="secondary" disabled={loading} type="submit">
                    Load documents
                  </button>
                </form>
                <DataTable
                  columns={['Type', 'File URL']}
                  rows={lookupDocuments.map((doc) => [
                    doc.type,
                    <a href={doc.file_url} key={doc._id || doc.id} rel="noreferrer" target="_blank">
                      Open file
                    </a>,
                  ])}
                  emptyText="No documents loaded."
                />
              </section>
            </div>
          ) : null}

          {role === 'admin' ? (
            <div className="grid two-up">
              <section className="panel">
                <div className="panel-header">
                  <h2>Portfolio snapshot</h2>
                  <span className="hint">Admin metrics</span>
                </div>
                <div className="report-grid">
                  <MetricCard label="Total requests" value={reports?.total_requests ?? 0} />
                  <MetricCard label="Approved" value={reports?.approved ?? 0} />
                  <MetricCard label="Rejected" value={reports?.rejected ?? 0} />
                </div>
              </section>

              <section className="panel">
                <div className="panel-header">
                  <h2>Create operator</h2>
                  <span className="hint">Admin action</span>
                </div>
                <form className="form-grid" onSubmit={handleCreateOperator}>
                  <label>
                    Operator name
                    <input
                      value={operatorForm.name}
                      onChange={(event) =>
                        setOperatorForm({ ...operatorForm, name: event.target.value })
                      }
                      required
                    />
                  </label>
                  <label>
                    Circle
                    <input
                      value={operatorForm.circle}
                      onChange={(event) =>
                        setOperatorForm({ ...operatorForm, circle: event.target.value })
                      }
                      required
                    />
                  </label>
                  <button className="primary" disabled={loading} type="submit">
                    Add operator
                  </button>
                </form>
              </section>

              <section className="panel wide">
                <div className="panel-header">
                  <h2>Approval queue</h2>
                  <span className="hint">Approve or reject verified requests</span>
                </div>
                <div className="stack-list">
                  {requests.length ? (
                    requests.map((request) => (
                      <article className="request-card" key={request._id || request.id}>
                        <div>
                          <h3>{request.mobile_number}</h3>
                          <p>
                            {request.current_operator} to {request.target_operator}
                          </p>
                          <small>Status: {request.status}</small>
                        </div>
                        <div className="inline-actions">
                          <button
                            className="primary"
                            disabled={loading || request.status === 'approved'}
                            onClick={() => handleAdminDecision(request._id || request.id, 'approve')}
                            type="button"
                          >
                            Approve
                          </button>
                          <button
                            className="danger"
                            disabled={loading || request.status === 'rejected'}
                            onClick={() => handleAdminDecision(request._id || request.id, 'reject')}
                            type="button"
                          >
                            Reject
                          </button>
                        </div>
                      </article>
                    ))
                  ) : (
                    <p className="empty">No requests available.</p>
                  )}
                </div>
              </section>
            </div>
          ) : null}
        </>
      )}
    </div>
  )
}

function MetricCard({ label, value }) {
  return (
    <article className="metric-card">
      <strong>{value}</strong>
      <span>{label}</span>
    </article>
  )
}

function DataTable({ columns, rows, emptyText }) {
  if (!rows.length) {
    return <p className="empty">{emptyText}</p>
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column}>{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, cellIndex) => (
                <td key={`${rowIndex}-${cellIndex}`}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default App
