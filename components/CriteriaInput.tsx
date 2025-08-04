
'use client';

import { useState } from 'react';

interface Criterion {
  id: string;
  name: string;
  weight: number;
  type: 'benefit' | 'cost';
}

interface CriteriaInputProps {
  criteria: Criterion[];
  onCriteriaChange: (criteria: Criterion[]) => void;
}

export default function CriteriaInput({ criteria, onCriteriaChange }: CriteriaInputProps) {
  const addCriterion = () => {
    const newCriterion: Criterion = {
      id: Date.now().toString(),
      name: '',
      weight: 1,
      type: 'benefit'
    };
    onCriteriaChange([...criteria, newCriterion]);
  };

  const updateCriterion = (id: string, field: keyof Criterion, value: string | number) => {
    const updated = criteria.map(criterion =>
      criterion.id === id ? { ...criterion, [field]: value } : criterion
    );
    onCriteriaChange(updated);
  };

  const removeCriterion = (id: string) => {
    onCriteriaChange(criteria.filter(criterion => criterion.id !== id));
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-800">
          <i className="ri-settings-3-line w-6 h-6 flex items-center justify-center inline-block mr-2"></i>
          Konfigurasi Kriteria
        </h2>
        <button
          onClick={addCriterion}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 whitespace-nowrap cursor-pointer flex items-center gap-2"
        >
          <i className="ri-add-line w-4 h-4 flex items-center justify-center"></i>
          Tambah Kriteria
        </button>
      </div>
      
      <div className="space-y-4">
        {criteria.map((criterion, index) => (
          <div key={criterion.id} className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg">
            <div className="flex-1">
              <input
                type="text"
                placeholder={`Kriteria ${index + 1} (misal: Tingkat Penghasilan)`}
                value={criterion.name}
                onChange={(e) => updateCriterion(criterion.id, 'name', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              />
            </div>
            <div className="w-24">
              <input
                type="number"
                placeholder="Bobot"
                value={criterion.weight}
                onChange={(e) => updateCriterion(criterion.id, 'weight', parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                min="0"
                step="0.1"
              />
            </div>
            <div className="relative">
              <select
                value={criterion.type}
                onChange={(e) => updateCriterion(criterion.id, 'type', e.target.value as 'benefit' | 'cost')}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer pr-8 text-sm"
              >
                <option value="benefit">Benefit</option>
                <option value="cost">Cost</option>
              </select>
            </div>
            <button
              onClick={() => removeCriterion(criterion.id)}
              className="text-red-600 hover:text-red-800 cursor-pointer w-8 h-8 flex items-center justify-center"
            >
              <i className="ri-delete-bin-line w-4 h-4 flex items-center justify-center"></i>
            </button>
          </div>
        ))}
        
        {criteria.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <i className="ri-folder-add-line w-12 h-12 flex items-center justify-center mx-auto mb-2 text-gray-400"></i>
            <p>Belum ada kriteria yang ditambahkan. Klik "Tambah Kriteria" untuk memulai.</p>
          </div>
        )}
      </div>
    </div>
  );
}
