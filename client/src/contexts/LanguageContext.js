import React, { createContext, useState, useContext } from 'react';

// Create context
const LanguageContext = createContext();

// Custom hook
export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

// Translations object
const translations = {
  en: {
    // Common
    appName: 'MIG',
    dashboard: 'Dashboard',
    incidents: 'Incidents',
    roles: 'Roles',
    users: 'Users',
    lookups: 'Lookups',
    reports: 'Reports',
    profile: 'Profile',
    settings: 'Settings',
    logout: 'Logout',
    login: 'Login',
    register: 'Register',
    
    // Actions
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    edit: 'Edit',
    add: 'Add',
    search: 'Search',
    filter: 'Filter',
    clear: 'Clear',
    
    // Form fields
    username: 'Username',
    password: 'Password',
    email: 'Email',
    firstName: 'First Name',
    lastName: 'Last Name',
    phoneNumber: 'Phone Number',
    organization: 'Organization',
    
    // Status messages
    loading: 'Loading...',
    error: 'Error',
    success: 'Success',
    confirmDelete: 'Are you sure you want to delete this?',
    
    // Login page
    loggingIn: 'Logging in...',
    loginError: 'Invalid username or password',
    
    // Incident form
    reportNewIncident: 'Report New Incident',
    incidentDetails: 'Incident Details',
    dateOfReport: 'Date of Report',
    timeOfReport: 'Time of Report',
    incidentType: 'Incident Type',
    manmade: 'Manmade',
    accident: 'Accident',
    description: 'Description',
    status: 'Status',
    actions: 'Actions'
  },
  am: {
    // Common
    appName: 'የአደጋ ሪፖርት ሥርዓት',
    dashboard: 'ዳሽቦርድ',
    incidents: 'አደጋዎች',
    users: 'ተጠቃሚዎች',
    roles: 'ሚናዎች',
    lookups: 'መረጃዎች',
    reports: 'ሪፖርቶች',
    profile: 'መገለጫ',
    settings: 'ቅንብሮች',
    logout: 'ውጣ',
    login: 'ግባ',
    register: 'ተመዝገብ',
    
    // Actions
    save: 'አስቀምጥ',
    cancel: 'ሰርዝ',
    delete: 'ሰርዝ',
    edit: 'አርትዕ',
    add: 'ጨምር',
    search: 'ፈልግ',
    filter: 'አጣራ',
    clear: 'አጽዳ',
    
    // Form fields
    username: 'የተጠቃሚ ስም',
    password: 'የይለፍ ቃል',
    email: 'ኢሜይል',
    firstName: 'ስም',
    lastName: 'የአባት ስም',
    phoneNumber: 'ስልክ ቁጥር',
    organization: 'ድርጅት',
    
    // Status messages
    loading: 'በመጫን ላይ...',
    error: 'ስህተት',
    success: 'ስኬት',
    confirmDelete: 'ይህንን መሰረዝ እንደሚፈልጉ እርግጠኛ ነዎት?',
    
    // Login page
    loggingIn: 'በመግባት ላይ...',
    loginError: 'የተጠቃሚ ስም ወይም የይለፍ ቃል ትክክል አይደለም',
    
    // Incident form
    reportNewIncident: 'አዲስ አደጋ ሪፖርት አድርግ',
    incidentDetails: 'የአደጋ ዝርዝሮች',
    dateOfReport: 'የሪፖርት ቀን',
    timeOfReport: 'የሪፖርት ሰዓት',
    incidentType: 'የአደጋ አይነት',
    manmade: 'ሰው ሰራሽ',
    accident: 'አደጋ',
    description: 'መግለጫ',
    status: 'ሁኔታ',
    actions: 'ድርጊቶች'
  }
};

// Language Provider
export const LanguageProvider = ({ children }) => {
  const [currentLanguage, setCurrentLanguage] = useState(() => {
    return localStorage.getItem('language') || 'en';
  });

  // Available languages
  const languages = [
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'am', name: 'አማርኛ', flag: '🇪🇹' }
  ];

  // Change language
  const changeLanguage = (langCode) => {
    setCurrentLanguage(langCode);
    localStorage.setItem('language', langCode);
  };

  // Translation function
  const t = (key) => {
    if (!key) return '';
    return translations[currentLanguage]?.[key] || translations.en[key] || key;
  };

  const value = {
    currentLanguage,
    languages,
    changeLanguage,
    t
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};