import type { DecisionRecord, User } from '../types';

export const currentUser: User = {
  id: '1',
  name: 'Hasan Cavit Koçak',
  role: 'SAP BTP Yöneticisi',
  avatar: 'HCK',
};

export const initialRecords: DecisionRecord[] = [
  {
    id: '1',
    title: 'Tedarikçi Onay Süreci',
    department: 'Satın Alma',
    responsible: 'Ahmet Yılmaz',
    startDate: '2024-01-10',
    decisionDate: '2024-01-17',
    delayDays: 7,
    hourlyRate: 850,
    affectedPersonnel: 5,
    opportunityCost: 45000,
    status: 'completed',
    category: 'satın_alma',
    description: 'Yeni tedarikçi onay sürecinde yaşanan gecikme',
    totalCost: 297500,
  },
  {
    id: '2',
    title: 'Üretim Duruş Kararı',
    department: 'Üretim',
    responsible: 'Mehmet Demir',
    startDate: '2024-01-20',
    decisionDate: null,
    delayDays: 12,
    hourlyRate: 1200,
    affectedPersonnel: 15,
    opportunityCost: 120000,
    status: 'critical',
    category: 'üretim',
    description: 'Üretim hattı duruş kararı beklemede',
    totalCost: 864000,
  },
  {
    id: '3',
    title: 'IT Altyapı Yatırımı',
    department: 'Bilgi Teknolojileri',
    responsible: 'Zeynep Kaya',
    startDate: '2024-01-15',
    decisionDate: '2024-01-22',
    delayDays: 5,
    hourlyRate: 950,
    affectedPersonnel: 8,
    opportunityCost: 30000,
    status: 'completed',
    category: 'it',
    description: 'Sunucu yükseltme kararı gecikmesi',
    totalCost: 228000,
  },
  {
    id: '4',
    title: 'İK İşe Alım Onayı',
    department: 'İnsan Kaynakları',
    responsible: 'Fatma Şahin',
    startDate: '2024-02-01',
    decisionDate: null,
    delayDays: 9,
    hourlyRate: 650,
    affectedPersonnel: 3,
    opportunityCost: 25000,
    status: 'pending',
    category: 'hr',
    description: '3 pozisyon için işe alım onayı bekliyor',
    totalCost: 140400,
  },
  {
    id: '5',
    title: 'Bütçe Revizyon Onayı',
    department: 'Finans',
    responsible: 'Ali Çelik',
    startDate: '2024-02-05',
    decisionDate: '2024-02-09',
    delayDays: 4,
    hourlyRate: 1100,
    affectedPersonnel: 6,
    opportunityCost: 55000,
    status: 'completed',
    category: 'finans',
    description: 'Q1 bütçe revizyon onay gecikmesi',
    totalCost: 211200,
  },
];

export const calculateCost = (record: Omit<DecisionRecord, 'id' | 'totalCost'>): number => {
  const workHoursPerDay = 8;
  const operationalCost = record.delayDays * workHoursPerDay * record.hourlyRate * record.affectedPersonnel;
  const inefficiencyCost = operationalCost * 0.2;
  return operationalCost + inefficiencyCost + record.opportunityCost;
};
