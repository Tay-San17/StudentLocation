import React, { useState, useEffect } from 'react';
import { Form, Button, Table, Badge, Card, Container, Row, Col } from 'react-bootstrap';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { FaMapMarkerAlt, FaUserGraduate, FaMap } from 'react-icons/fa';

const customMarker = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const MapUpdater = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
};

export default function App() {
  const [students, setStudents] = useState([]);
  const [validated, setValidated] = useState(false);
  const [mapCenter, setMapCenter] = useState([14.5995, 120.9842]);
  
  const [formData, setFormData] = useState({
    firstname: '',
    lastname: '',
    course: '',
    email: '',
    address: ''
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    
    if (form.checkValidity() === false) {
      e.stopPropagation();
      setValidated(true);
      return;
    }

    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(formData.address)}`);
      const data = await response.json();

      if (data && data.length > 0) {
        const lat = parseFloat(data[0].lat);
        const lng = parseFloat(data[0].lon);

        const newStudent = {
          id: Date.now(),
          ...formData,
          lat,
          lng
        };

        setStudents([...students, newStudent]);
        setMapCenter([lat, lng]); 
        
        setFormData({ firstname: '', lastname: '', course: '', email: '', address: '' });
        setValidated(false);
      } else {
        alert("Address not found. Please provide a more specific address.");
      }
    } catch (error) {
      console.error("Error fetching coordinates:", error);
      alert("Failed to locate address. Please try again.");
    }
  };

  const handleDelete = (id) => {
    setStudents(students.filter(student => student.id !== id));
  };

  return (
    <div className="min-h-screen pb-10 bg-[#e8e3ce]">
      <div className="bg-[#f4f1e1] shadow-sm py-4 mb-4 border-b-4 border-[#cd5c1f]">
        <Container fluid className="px-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="bg-[#cd5c1f] text-white p-2.5 rounded-lg flex items-center justify-center">
                <FaMapMarkerAlt size={24} />
              </div>
              <div>
                <h2 className="m-0 font-extrabold text-[#2c1d11] text-2xl tracking-tight" style={{ color: '#2c1d11' }}>
                  Student Location System
                </h2>
                <p className="m-0 text-sm font-medium text-[#6e5843]" style={{ color: '#6e5843' }}>
                  Register students and view their locations on the map.
                </p>
              </div>
            </div>
            <div className="bg-[#e2dcbf] px-4 py-2 rounded-lg border border-[#c4bc96] text-center min-w-[130px]">
              <div className="text-[11px] text-[#544332] font-bold uppercase tracking-wider">Total Students</div>
              <div className="text-2xl font-black text-[#2c1d11]" style={{ color: '#2c1d11' }}>{students.length}</div>
            </div>
          </div>
        </Container>
      </div>

      <Container fluid className="px-4">
        <Row className="g-4">
          <Col lg={8}>
            <Card className="border-0 shadow-sm h-full bg-[#fcfaf2]">
              <Card.Header className="bg-[#fcfaf2] border-bottom-0 pt-4 pb-0 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="bg-[#4a5d23] text-white p-2 rounded-md">
                    <FaMap size={18} />
                  </div>
                  <div>
                    <h5 className="m-0 font-bold text-[#2c1d11]" style={{ color: '#2c1d11' }}>Student Locations</h5>
                    <p className="m-0 text-xs text-[#6e5843]" style={{ color: '#6e5843' }}>Interactive student location map</p>
                  </div>
                </div>
                <Badge className="bg-[#4a5d23] text-white border-0 px-3 py-2">{students.length} Locations</Badge>
              </Card.Header>
              <Card.Body className="p-4">
                <div className="h-[600px] rounded-lg overflow-hidden border border-[#c4bc96]">
                  <MapContainer center={mapCenter} zoom={10} style={{ height: '100%', width: '100%' }}>
                    <TileLayer
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    <MapUpdater center={mapCenter} />
                    {students.map((student) => (
                      <Marker key={student.id} position={[student.lat, student.lng]} icon={customMarker}>
                        <Popup>
                          <div className="p-1">
                            <h6 className="font-bold mb-1 text-[#2c1d11]">{student.firstname} {student.lastname}</h6>
                            <Badge className="bg-[#cd5c1f] text-white border-0 mb-2">{student.course}</Badge>
                            <div className="text-xs text-[#544332] space-y-1">
                              <p className="m-0"><strong>Email:</strong> {student.email}</p>
                              <p className="m-0"><strong>Address:</strong> {student.address}</p>
                              <p className="m-0 text-[#857667] mt-2">
                                {student.lat.toFixed(5)}, {student.lng.toFixed(5)}
                              </p>
                            </div>
                          </div>
                        </Popup>
                      </Marker>
                    ))}
                  </MapContainer>
                </div>
              </Card.Body>
            </Card>
          </Col>

          <Col lg={4}>
            <Card className="border-0 shadow-sm h-full bg-[#fcfaf2]">
              <Card.Body className="p-4">
                <div className="flex items-center gap-2 mb-4">
                  <div className="bg-[#cd5c1f] text-white p-2 rounded-md">
                    <FaUserGraduate size={20} />
                  </div>
                  <div>
                    <h4 className="m-0 font-bold text-[#2c1d11]" style={{ color: '#2c1d11' }}>Student Registration</h4>
                    <p className="m-0 text-xs text-[#6e5843]" style={{ color: '#6e5843' }}>Enter the student's information and address.</p>
                  </div>
                </div>

                <Form noValidate validated={validated} onSubmit={handleRegister}>
                  <Form.Group className="mb-3">
                    <Form.Label className="text-sm font-semibold text-[#2c1d11]">Firstname</Form.Label>
                    <Form.Control required type="text" name="firstname" value={formData.firstname} onChange={handleInputChange} placeholder="Enter firstname" className="border-[#c4bc96] bg-white focus:border-[#cd5c1f]" />
                    <Form.Control.Feedback type="invalid">Firstname is required.</Form.Control.Feedback>
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label className="text-sm font-semibold text-[#2c1d11]">Lastname</Form.Label>
                    <Form.Control required type="text" name="lastname" value={formData.lastname} onChange={handleInputChange} placeholder="Enter lastname" className="border-[#c4bc96] bg-white focus:border-[#cd5c1f]" />
                    <Form.Control.Feedback type="invalid">Lastname is required.</Form.Control.Feedback>
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label className="text-sm font-semibold text-[#2c1d11]">Course</Form.Label>
                    <Form.Select required name="course" value={formData.course} onChange={handleInputChange} className="border-[#c4bc96] bg-white focus:border-[#cd5c1f]">
                      <option value="">Select Course</option>
                      <option value="BSIT">BSIT</option>
                      <option value="BSCS">BSCS</option>
                      <option value="BSIS">BSIS</option>
                      <option value="BSEMC">BSEMC</option>
                      <option value="BSA">BSA</option>
                    </Form.Select>
                    <Form.Control.Feedback type="invalid">Please select a course.</Form.Control.Feedback>
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label className="text-sm font-semibold text-[#2c1d11]">Email</Form.Label>
                    <Form.Control required type="email" name="email" value={formData.email} onChange={handleInputChange} placeholder="student@email.com" className="border-[#c4bc96] bg-white focus:border-[#cd5c1f]" />
                    <Form.Control.Feedback type="invalid">Please provide a valid email.</Form.Control.Feedback>
                  </Form.Group>

                  <Form.Group className="mb-4">
                    <Form.Label className="text-sm font-semibold text-[#2c1d11]">Address</Form.Label>
                    <Form.Control required as="textarea" rows={3} name="address" value={formData.address} onChange={handleInputChange} placeholder="Example: Pasay City, Philippines" className="border-[#c4bc96] bg-white focus:border-[#cd5c1f]" />
                    <Form.Text className="text-[#6e5843] text-xs">Your address will be converted into coordinates.</Form.Text>
                    <Form.Control.Feedback type="invalid">Address is required.</Form.Control.Feedback>
                  </Form.Group>

                  <Button type="submit" className="w-full py-2 font-semibold bg-[#cd5c1f] hover:bg-[#a84713] border-0 text-white transition-colors duration-200">
                    Register Student
                  </Button>
                </Form>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        <Row className="mt-4">
          <Col>
            <Card className="border-0 shadow-sm bg-[#fcfaf2]">
              <Card.Header className="bg-[#fcfaf2] border-bottom-0 pt-4 pb-0 flex justify-between items-center">
                <div>
                  <h4 className="m-0 font-bold text-[#2c1d11]" style={{ color: '#2c1d11' }}>Student Records</h4>
                  <p className="m-0 text-xs text-[#6e5843]" style={{ color: '#6e5843' }}>All registered students.</p>
                </div>
                <Badge className="bg-[#4a5d23] text-white border-0 px-3 py-2">{students.length} Records</Badge>
              </Card.Header>
              <Card.Body className="p-4">
                <Table responsive hover className="align-middle border-[#c4bc96]">
                  <thead className="bg-[#e2dcbf]">
                    <tr>
                      <th className="text-[#2c1d11] font-bold text-sm border-0">#</th>
                      <th className="text-[#2c1d11] font-bold text-sm border-0">Student</th>
                      <th className="text-[#2c1d11] font-bold text-sm border-0">Course</th>
                      <th className="text-[#2c1d11] font-bold text-sm border-0">Email</th>
                      <th className="text-[#2c1d11] font-bold text-sm border-0">Address</th>
                      <th className="text-[#2c1d11] font-bold text-sm border-0">Coordinates</th>
                      <th className="text-[#2c1d11] font-bold text-sm border-0">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="text-center py-4 text-[#6e5843] border-0">No students registered yet.</td>
                      </tr>
                    ) : (
                      students.map((student, index) => (
                        <tr key={student.id} className="border-b border-[#e2dcbf]">
                          <td className="border-0"><span className="bg-[#e2dcbf] text-[#2c1d11] px-2 py-1 rounded-full text-xs font-bold">{index + 1}</span></td>
                          <td className="font-semibold text-[#2c1d11] border-0">{student.firstname} {student.lastname}</td>
                          <td className="border-0"><Badge className="bg-[#cd5c1f] text-white">{student.course}</Badge></td>
                          <td className="text-[#544332] border-0">{student.email}</td>
                          <td className="text-[#544332] text-sm max-w-[200px] truncate border-0" title={student.address}>{student.address}</td>
                          <td className="text-xs text-[#6e5843] border-0">
                            Lat: {student.lat.toFixed(5)}<br/>
                            Lng: {student.lng.toFixed(5)}
                          </td>
                          <td className="border-0">
                            <Button size="sm" className="bg-transparent border border-red-700 text-red-700 hover:bg-red-700 hover:text-white transition-colors duration-200" onClick={() => handleDelete(student.id)}>
                              Delete
                            </Button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </Table>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
}