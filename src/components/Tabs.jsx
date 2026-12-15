import React, { useState } from 'react';
import '../assets/css/Tabs.css'; 
import AidEstimator from '../components/AidEstimatorWithJavelinaPromise'

const tabList = [
  { id: 'attendance', title: 'Cost of Attendance' },
  { id: 'aid', title: 'Financial Aid' },
  { id: 'plan', title: 'Payment Plan' },
];

const Tabs = () => {
  const [activeTab, setActiveTab] = useState(tabList[0].id);

  return (
    <div>
      <div className="tabs-nav">
        {tabList.map(tab => (
          <button
            key={tab.id}
            className={`tab-btn${activeTab === tab.id ? ' active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.title}
          </button>
        ))}
      </div>

      <div className="tabs-content">
        <div className={`tab-panel${activeTab === 'attendance' ? ' active' : ''}`}>
          <h2>Cost of Attendance</h2>
          {/* Put your content here */}
        </div>
        <div className={`tab-panel${activeTab === 'aid' ? ' active' : ''}`}>
          <h2>Financial Aid</h2>
          <AidEstimator/>
        </div>
        <div className={`tab-panel${activeTab === 'plan' ? ' active' : ''}`}>
          <h2>Payment Plan</h2>
          {/* Put your content here */}
        </div>
      </div>
    </div>
  );
};

export default Tabs;