import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FileText, Map, User, Heart, GraduationCap, Users } from 'lucide-react';

const servicesList = [
  "Income Certificate", "Community Certificate", "Nativity Certificate", "Legal Heir Certificate",
  "First Graduate Certificate", "Residence Certificate", "Widow Certificate", "Farmer Certificate",
  "Family Certificate", "Birth Certificate", "Death Certificate", "Marriage Certificate",
  "Senior Citizen Certificate", "Disability Certificate", "Pension Certificate", "OBC Certificate",
  "Unemployment Certificate", "Aadhaar Update Request", "Ration Card Services", "Land Record Services",
  "Income Tax Related Services", "Business License Certificate", "Water Connection Certificate",
  "Electricity Connection Certificate", "EWS Certificate", "Bonafide Certificate", "Transfer Certificate",
  "Migration Certificate", "Minority Certificate", "Agriculture Subsidy Certificate"
];

const icons = [FileText, Users, Map, User, GraduationCap, Heart];
const colors = ['text-green-600 bg-green-100', 'text-blue-600 bg-blue-100', 'text-orange-600 bg-orange-100', 'text-purple-600 bg-purple-100', 'text-red-600 bg-red-100', 'text-indigo-600 bg-indigo-100'];

const services = servicesList.map((name, index) => ({
  id: name.toLowerCase().replace(/ /g, '-'),
  name,
  icon: icons[index % icons.length],
  theme: colors[index % colors.length]
}));

const Dashboard = () => {
  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Revenue Department Services</h1>
          <p className="text-gray-500 mt-1">Apply for certificates online easily.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((service, index) => (
          <motion.div
            key={service.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Link to={`/service/${service.id}`} className="block h-full group">
              <div className="bg-white p-6 rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 group-hover:border-brand-200 h-full flex flex-col items-start relative overflow-hidden">
                <div className={`p-4 rounded-xl ${service.theme} mb-4 group-hover:scale-110 transition-transform`}>
                  <service.icon className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{service.name}</h3>
                <p className="text-gray-500 text-sm mt-auto">Instant self-declaration application.</p>
                
                {/* Hover decorative element */}
                <div className="absolute -bottom-2 -right-2 w-24 h-24 bg-gradient-to-br from-brand-100 to-transparent rounded-full opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
