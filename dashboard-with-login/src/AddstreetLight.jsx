import React, { useState } from 'react';
import { db } from '../firebase';
import { collection, addDoc } from 'firebase/firestore';
import './AddStreetLight.css';

function AddStreetLight({ onClose }) {

  const [light, setLight] = useState({
    lightNo: '',
    loc: '',
    st: ''
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setLight({
      ...light,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      await addDoc(collection(db, 'street_lights'), {
        ...light,
        on: false,
        fault: false,
        faultType: 'None',
        createdAt: new Date().toISOString()
      });

      alert('Street Light Added Successfully!');

      setLight({
        lightNo: '',
        loc: '',
        st: ''
      });

      onClose();

    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-light-container">

      <div className="add-light-card">

        <h2>Add New Street Light</h2>

        <form onSubmit={handleSubmit}>

          <label>Street Light ID</label>
          <input
            type="text"
            name="lightNo"
            placeholder="Example: #101"
            value={light.lightNo}
            onChange={handleChange}
            required
          />

          <label>Location</label>
          <input
            type="text"
            name="loc"
            placeholder="Enter location"
            value={light.loc}
            onChange={handleChange}
            required
          />

          <label>Street Name</label>
          <input
            type="text"
            name="st"
            placeholder="Enter street name"
            value={light.st}
            onChange={handleChange}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Saving...' : 'Save Street Light'}
          </button>

          <button
            type="button"
            className="cancel-btn"
            onClick={onClose}
          >
            Cancel
          </button>

        </form>

      </div>
    </div>
  );
}

export default AddStreetLight;