import React, { useState, useEffect } from 'react';
import { MapPin, Plus, FileText, Menu, X, LogOut, Camera, AlertCircle, CheckCircle, Clock, Navigation, ChevronRight, Star, Droplet } from 'lucide-react';

const SmartWasteApp = () => {
  // Auth States
  const [currentUser, setCurrentUser] = useState(null);
  const [isRegistering, setIsRegistering] = useState(false);
  const [mobileNumber, setMobileNumber] = useState('');
  const [fullName, setFullName] = useState('');
  const [address, setAddress] = useState('');
  const [loginError, setLoginError] = useState('');

  // Dashboard States
  const [currentPage, setCurrentPage] = useState('map');
  const [selectedBin, setSelectedBin] = useState(null);
  const [userLocation, setUserLocation] = useState({ lat: 28.7041, lng: 77.1025 }); // Default: Delhi
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showReportForm, setShowReportForm] = useState(false);
  const [reportForm, setReportForm] = useState({
    location: '',
    description: '',
    issueType: 'overflow',
    photo: null
  });
  const [userReports, setUserReports] = useState([]);
  const [allBins, setAllBins] = useState([
    { id: 1, lat: 28.7041, lng: 77.1025, status: 'empty', lastCleaned: '2024-03-08', name: 'Bin - Main Street' },
    { id: 2, lat: 28.7050, lng: 77.1030, status: 'half', lastCleaned: '2024-03-07', name: 'Bin - Park Area' },
    { id: 3, lat: 28.7032, lng: 77.1020, status: 'full', lastCleaned: '2024-03-06', name: 'Bin - Market Square' },
    { id: 4, lat: 28.7055, lng: 77.1035, status: 'empty', lastCleaned: '2024-03-08', name: 'Bin - Residential Block A' },
    { id: 5, lat: 28.7035, lng: 77.1015, status: 'half', lastCleaned: '2024-03-07', name: 'Bin - School Zone' },
  ]);

  // Mock Admin Reports
  const [adminReports, setAdminReports] = useState([]);

  // Get user location
  useEffect(() => {
    if (navigator.geolocation && currentUser) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => console.log('Location access denied')
      );
    }
  }, [currentUser]);

  // Login Handler
  const handleLogin = (e) => {
    e.preventDefault();
    setLoginError('');

    if (!mobileNumber || !fullName || !address) {
      setLoginError('Please fill all fields');
      return;
    }

    if (!/^[0-9]{10}$/.test(mobileNumber)) {
      setLoginError('Please enter a valid 10-digit mobile number');
      return;
    }

    setCurrentUser({ mobileNumber, fullName, address });
    setMobileNumber('');
    setFullName('');
    setAddress('');
    setIsRegistering(false);
  };

  // Handle Report Submission
  const handleReportSubmit = (e) => {
    e.preventDefault();
    
    if (!reportForm.description) {
      alert('Please add a description');
      return;
    }

    const newReport = {
      id: Date.now(),
      userId: currentUser.mobileNumber,
      location: reportForm.location || `${userLocation.lat.toFixed(4)}, ${userLocation.lng.toFixed(4)}`,
      description: reportForm.description,
      issueType: reportForm.issueType,
      status: 'Pending',
      dateSubmitted: new Date().toLocaleDateString(),
      lat: userLocation.lat,
      lng: userLocation.lng
    };

    setUserReports([newReport, ...userReports]);
    setAdminReports([newReport, ...adminReports]);
    setReportForm({ location: '', description: '', issueType: 'overflow', photo: null });
    setShowReportForm(false);
    alert('Report submitted successfully!');
  };

  // Find nearest bin
  const findNearestBin = () => {
    if (!userLocation) return null;
    let nearest = allBins[0];
    let minDistance = Math.sqrt(Math.pow(allBins[0].lat - userLocation.lat, 2) + Math.pow(allBins[0].lng - userLocation.lng, 2));

    allBins.forEach(bin => {
      const distance = Math.sqrt(Math.pow(bin.lat - userLocation.lat, 2) + Math.pow(bin.lng - userLocation.lng, 2));
      if (distance < minDistance) {
        minDistance = distance;
        nearest = bin;
      }
    });

    setSelectedBin(nearest);
    return nearest;
  };

  // Get status color
  const getStatusColor = (status) => {
    switch (status) {
      case 'empty': return '#22c55e';
      case 'half': return '#f59e0b';
      case 'full': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'empty': return 'Empty';
      case 'half': return 'Half-full';
      case 'full': return 'Full';
      default: return 'Unknown';
    }
  };

  // Auth Page
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 flex items-center justify-center p-4 relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-green-200 rounded-full blur-3xl opacity-20 -mr-48 -mt-48"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-teal-200 rounded-full blur-3xl opacity-20 -ml-48 -mb-48"></div>

        <div className="w-full max-w-md relative z-10">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl mb-4 shadow-lg">
              <Droplet className="text-white" size={32} />
            </div>
            <h1 className="text-4xl font-black text-gray-900 mb-2 tracking-tight">EcoTrash</h1>
            <p className="text-gray-600 font-medium">Smart Waste Management System</p>
          </div>

          <div className="bg-white rounded-3xl shadow-2xl p-8 backdrop-blur-xl bg-opacity-95 border border-green-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              {isRegistering ? 'Create Account' : 'Welcome Back'}
            </h2>

            <form onSubmit={handleLogin} className="space-y-4">
              {loginError && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
                  <AlertCircle className="text-red-500 flex-shrink-0 mt-0.5" size={20} />
                  <p className="text-red-700 font-medium text-sm">{loginError}</p>
                </div>
              )}

              {isRegistering && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-green-500 focus:outline-none transition-colors bg-gray-50 focus:bg-white"
                  />
                </div>
              )}

              {!isRegistering && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-green-500 focus:outline-none transition-colors bg-gray-50 focus:bg-white"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Mobile Number</label>
                <input
                  type="tel"
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="10-digit mobile number"
                  maxLength="10"
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-green-500 focus:outline-none transition-colors bg-gray-50 focus:bg-white"
                />
              </div>

              {isRegistering && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Address</label>
                  <textarea
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Enter your address"
                    rows="3"
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-green-500 focus:outline-none transition-colors bg-gray-50 focus:bg-white resize-none"
                  />
                </div>
              )}

              {!isRegistering && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Address</label>
                  <textarea
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Enter your address"
                    rows="3"
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-green-500 focus:outline-none transition-colors bg-gray-50 focus:bg-white resize-none"
                  />
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold py-3 rounded-xl hover:shadow-lg transition-all duration-200 transform hover:scale-105 text-lg"
              >
                {isRegistering ? 'Create Account' : 'Login'}
              </button>
            </form>

            <div className="mt-6 text-center">
              <button
                onClick={() => {
                  setIsRegistering(!isRegistering);
                  setLoginError('');
                }}
                className="text-green-600 font-semibold hover:text-green-700 transition-colors"
              >
                {isRegistering ? 'Already have an account? Login' : "Don't have an account? Register"}
              </button>
            </div>
          </div>

          <div className="mt-8 text-center text-gray-600 text-sm">
            <p>Demo credentials: Use any 10-digit number as mobile</p>
          </div>
        </div>
      </div>
    );
  }

  // Dashboard Page
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50">
      {/* Header */}
      <header className="bg-white border-b-2 border-green-100 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center">
              <Droplet className="text-white" size={24} />
            </div>
            <h1 className="text-2xl font-black text-gray-900">EcoTrash</h1>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            <button
              onClick={() => setCurrentPage('map')}
              className={`font-semibold transition-colors ${currentPage === 'map' ? 'text-green-600' : 'text-gray-600 hover:text-green-600'}`}
            >
              Find Bins
            </button>
            <button
              onClick={() => setCurrentPage('reports')}
              className={`font-semibold transition-colors ${currentPage === 'reports' ? 'text-green-600' : 'text-gray-600 hover:text-green-600'}`}
            >
              My Reports
            </button>
            <button
              onClick={() => setCurrentUser(null)}
              className="flex items-center gap-2 bg-red-50 text-red-600 font-semibold px-4 py-2 rounded-lg hover:bg-red-100 transition-colors"
            >
              <LogOut size={18} /> Logout
            </button>
          </nav>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t-2 border-green-100 p-4 space-y-3 bg-gray-50">
            <button
              onClick={() => {
                setCurrentPage('map');
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-4 py-3 rounded-lg hover:bg-green-100 font-semibold text-gray-700 transition-colors"
            >
              Find Bins
            </button>
            <button
              onClick={() => {
                setCurrentPage('reports');
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-4 py-3 rounded-lg hover:bg-green-100 font-semibold text-gray-700 transition-colors"
            >
              My Reports
            </button>
            <button
              onClick={() => setCurrentUser(null)}
              className="w-full text-left px-4 py-3 rounded-lg bg-red-50 text-red-600 font-semibold hover:bg-red-100 transition-colors flex items-center gap-2"
            >
              <LogOut size={18} /> Logout
            </button>
          </div>
        )}
      </header>

      {/* User Welcome Banner */}
      <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white p-4 md:p-6">
        <div className="max-w-7xl mx-auto">
          <p className="font-semibold">Welcome, <span className="font-black">{currentUser.fullName}</span>!</p>
          <p className="text-green-50 text-sm">{currentUser.address}</p>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto p-4 md:p-6">
        {/* MAP PAGE */}
        {currentPage === 'map' && (
          <div className="space-y-6">
            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button
                onClick={findNearestBin}
                className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-2xl p-6 hover:shadow-lg transition-all transform hover:scale-105 font-bold flex items-center justify-between group"
              >
                <div className="flex items-center gap-3">
                  <Navigation size={24} />
                  <span>Find Nearest Bin</span>
                </div>
                <ChevronRight className="group-hover:translate-x-1 transition-transform" size={20} />
              </button>

              <button
                onClick={() => setShowReportForm(!showReportForm)}
                className="bg-gradient-to-br from-orange-500 to-orange-600 text-white rounded-2xl p-6 hover:shadow-lg transition-all transform hover:scale-105 font-bold flex items-center justify-between group"
              >
                <div className="flex items-center gap-3">
                  <Plus size={24} />
                  <span>Report Issue</span>
                </div>
                <ChevronRight className="group-hover:translate-x-1 transition-transform" size={20} />
              </button>

              <button
                onClick={() => setCurrentPage('reports')}
                className="bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-2xl p-6 hover:shadow-lg transition-all transform hover:scale-105 font-bold flex items-center justify-between group"
              >
                <div className="flex items-center gap-3">
                  <FileText size={24} />
                  <span>My Reports</span>
                </div>
                <ChevronRight className="group-hover:translate-x-1 transition-transform" size={20} />
              </button>
            </div>

            {/* Report Form */}
            {showReportForm && (
              <div className="bg-white rounded-2xl shadow-lg p-6 border-2 border-orange-200">
                <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                  <AlertCircle className="text-orange-500" size={28} />
                  Report a Problem
                </h3>

                <form onSubmit={handleReportSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Issue Type</label>
                    <select
                      value={reportForm.issueType}
                      onChange={(e) => setReportForm({ ...reportForm, issueType: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-orange-500 focus:outline-none transition-colors"
                    >
                      <option value="overflow">Garbage Overflow</option>
                      <option value="damaged">Damaged Bin</option>
                      <option value="illegal">Illegal Dumping</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Location</label>
                    <input
                      type="text"
                      value={reportForm.location || `${userLocation.lat.toFixed(4)}, ${userLocation.lng.toFixed(4)}`}
                      onChange={(e) => setReportForm({ ...reportForm, location: e.target.value })}
                      placeholder="Auto-detected from your location"
                      className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-orange-500 focus:outline-none transition-colors bg-gray-50"
                      readOnly
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                    <textarea
                      value={reportForm.description}
                      onChange={(e) => setReportForm({ ...reportForm, description: e.target.value })}
                      placeholder="Describe the issue in detail..."
                      rows="4"
                      className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-orange-500 focus:outline-none transition-colors resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Attach Photo (Optional)</label>
                    <label className="flex items-center justify-center w-full px-4 py-6 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-orange-400 hover:bg-orange-50 transition-colors">
                      <div className="flex flex-col items-center">
                        <Camera className="text-gray-400 mb-2" size={24} />
                        <span className="text-gray-600 font-medium">Click to upload photo</span>
                      </div>
                      <input
                        type="file"
                        className="hidden"
                        accept="image/*"
                        onChange={(e) => setReportForm({ ...reportForm, photo: e.target.files[0] })}
                      />
                    </label>
                  </div>

                  <div className="flex gap-3">
                    <button
                      type="submit"
                      className="flex-1 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold py-3 rounded-xl hover:shadow-lg transition-all transform hover:scale-105"
                    >
                      Submit Report
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowReportForm(false)}
                      className="flex-1 bg-gray-200 text-gray-700 font-bold py-3 rounded-xl hover:bg-gray-300 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Map Section */}
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden border-2 border-green-100">
              <div className="p-6 border-b-2 border-green-100">
                <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                  <MapPin className="text-green-600" size={28} />
                  Nearby Dustbins
                </h2>
                <p className="text-gray-600 text-sm mt-1">Green = Empty | Amber = Half-full | Red = Full</p>
              </div>

              <div className="p-6">
                {/* Map Placeholder - In production, use Google Maps or OpenStreetMap */}
                <div className="w-full h-96 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl border-2 border-blue-200 flex items-center justify-center relative overflow-hidden">
                  {/* Simplified Map Grid */}
                  <svg className="w-full h-full absolute inset-0 opacity-10" viewBox="0 0 400 300">
                    <defs>
                      <pattern id="grid" width="40" height="30" patternUnits="userSpaceOnUse">
                        <path d="M 40 0 L 0 0 0 30" fill="none" stroke="currentColor" strokeWidth="0.5" />
                      </pattern>
                    </defs>
                    <rect width="400" height="300" fill="url(#grid)" />
                  </svg>

                  {/* Bin Markers */}
                  <div className="relative w-full h-full p-8">
                    {allBins.map((bin) => (
                      <button
                        key={bin.id}
                        onClick={() => setSelectedBin(bin)}
                        className={`absolute w-12 h-12 rounded-full transform -translate-x-6 -translate-y-6 flex items-center justify-center font-bold text-white text-xs hover:scale-125 transition-transform ${
                          selectedBin?.id === bin.id ? 'ring-4 ring-white shadow-2xl scale-125' : 'shadow-lg hover:shadow-xl'
                        }`}
                        style={{
                          left: `${((bin.lng - 77.1010) / 0.005) * 100}%`,
                          top: `${((28.7060 - bin.lat) / 0.003) * 100}%`,
                          backgroundColor: getStatusColor(bin.status)
                        }}
                      >
                        {bin.id}
                      </button>
                    ))}

                    {/* User Location */}
                    <div
                      className="absolute w-4 h-4 bg-blue-500 rounded-full border-2 border-white shadow-lg transform -translate-x-2 -translate-y-2"
                      style={{
                        left: '50%',
                        top: '50%'
                      }}
                    >
                      <div className="absolute inset-0 rounded-full bg-blue-400 animate-ping opacity-75"></div>
                    </div>
                  </div>
                </div>

                {/* Selected Bin Details */}
                {selectedBin && (
                  <div className="mt-6 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 border-2 border-green-200">
                    <h3 className="text-xl font-bold text-gray-900 mb-4">{selectedBin.name}</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="bg-white rounded-lg p-4 border border-green-200">
                        <p className="text-gray-600 text-sm font-semibold">Bin ID</p>
                        <p className="text-2xl font-black text-green-600">{selectedBin.id}</p>
                      </div>
                      <div className="bg-white rounded-lg p-4 border border-green-200">
                        <p className="text-gray-600 text-sm font-semibold">Status</p>
                        <p className="text-lg font-bold mt-1" style={{ color: getStatusColor(selectedBin.status) }}>
                          {getStatusLabel(selectedBin.status)}
                        </p>
                        <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="h-2 rounded-full transition-all"
                            style={{
                              width: selectedBin.status === 'empty' ? '33%' : selectedBin.status === 'half' ? '66%' : '100%',
                              backgroundColor: getStatusColor(selectedBin.status)
                            }}
                          ></div>
                        </div>
                      </div>
                      <div className="bg-white rounded-lg p-4 border border-green-200">
                        <p className="text-gray-600 text-sm font-semibold">Last Cleaned</p>
                        <p className="text-lg font-bold text-gray-900 mt-1">{selectedBin.lastCleaned}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Bins List */}
                <div className="mt-6 space-y-3">
                  <h3 className="text-lg font-bold text-gray-900 mb-4">All Bins Nearby</h3>
                  {allBins.map((bin) => (
                    <button
                      key={bin.id}
                      onClick={() => setSelectedBin(bin)}
                      className={`w-full p-4 rounded-xl border-2 transition-all transform hover:scale-105 ${
                        selectedBin?.id === bin.id
                          ? 'bg-green-100 border-green-400 shadow-md'
                          : 'bg-white border-gray-200 hover:border-green-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4 flex-1">
                          <div
                            className="w-5 h-5 rounded-full"
                            style={{ backgroundColor: getStatusColor(bin.status) }}
                          ></div>
                          <div className="text-left">
                            <p className="font-bold text-gray-900">{bin.name}</p>
                            <p className="text-sm text-gray-600">{getStatusLabel(bin.status)}</p>
                          </div>
                        </div>
                        <ChevronRight className="text-gray-400" size={20} />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* REPORTS PAGE */}
        {currentPage === 'reports' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-lg p-6 border-2 border-purple-100">
              <h2 className="text-2xl font-bold text-gray-900 mb-2 flex items-center gap-2">
                <FileText className="text-purple-600" size={28} />
                My Reports
              </h2>
              <p className="text-gray-600">Track and manage all your garbage reports</p>
            </div>

            {userReports.length === 0 ? (
              <div className="bg-white rounded-2xl shadow-lg p-12 text-center border-2 border-gray-200">
                <AlertCircle className="mx-auto text-gray-400 mb-4" size={48} />
                <p className="text-gray-600 text-lg font-semibold">No reports yet</p>
                <p className="text-gray-500 text-sm mt-2 mb-6">Help keep our city clean by reporting garbage issues</p>
                <button
                  onClick={() => setCurrentPage('map')}
                  className="bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold px-6 py-3 rounded-xl hover:shadow-lg transition-all inline-block"
                >
                  Submit Your First Report
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {userReports.map((report) => (
                  <div key={report.id} className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-purple-500 hover:shadow-xl transition-all">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-lg font-bold text-gray-900 capitalize">{report.issueType}</h3>
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                            report.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                            report.status === 'In Progress' ? 'bg-blue-100 text-blue-800' :
                            'bg-green-100 text-green-800'
                          }`}>
                            {report.status}
                          </span>
                        </div>
                        <p className="text-gray-600 text-sm">Submitted: {report.dateSubmitted}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        {report.status === 'Pending' && <Clock className="text-yellow-500" size={20} />}
                        {report.status === 'In Progress' && <AlertCircle className="text-blue-500" size={20} />}
                        {report.status === 'Resolved' && <CheckCircle className="text-green-500" size={20} />}
                      </div>
                    </div>

                    <p className="text-gray-700 mb-4">{report.description}</p>

                    <div className="bg-gray-50 rounded-lg p-4 text-sm">
                      <p className="text-gray-600"><span className="font-semibold">Location:</span> {report.location}</p>
                    </div>

                    {/* Status Update Option (Simulated) */}
                    {report.status === 'Pending' && (
                      <button
                        onClick={() => {
                          const updatedReports = userReports.map(r => 
                            r.id === report.id ? { ...r, status: 'In Progress' } : r
                          );
                          setUserReports(updatedReports);
                        }}
                        className="mt-4 w-full bg-blue-50 text-blue-600 font-bold py-2 rounded-lg hover:bg-blue-100 transition-colors text-sm"
                      >
                        Update Status to In Progress
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 mt-12 border-t-4 border-green-500">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div>
              <h4 className="text-white font-bold mb-4 flex items-center gap-2">
                <Droplet className="text-green-400" size={20} />
                EcoTrash
              </h4>
              <p className="text-sm">Making cities cleaner, one report at a time.</p>
            </div>
            <div>
              <h4 className="text-white font-bold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-green-400 transition-colors">Find Bins</a></li>
                <li><a href="#" className="hover:text-green-400 transition-colors">Report Issue</a></li>
                <li><a href="#" className="hover:text-green-400 transition-colors">My Reports</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-bold mb-4">Support</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-green-400 transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-green-400 transition-colors">Contact Us</a></li>
                <li><a href="#" className="hover:text-green-400 transition-colors">Privacy Policy</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-700 pt-8 text-center text-sm">
            <p>&copy; 2024 EcoTrash. Building a cleaner future. 🌱</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default SmartWasteApp;
