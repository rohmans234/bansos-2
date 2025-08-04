
'use client';

interface Candidate {
  id: string;
  name: string;
  values: { [criterionId: string]: number };
}

interface Criterion {
  id: string;
  name: string;
  weight: number;
  type: 'benefit' | 'cost';
}

interface CandidateInputProps {
  candidates: Candidate[];
  criteria: Criterion[];
  onCandidatesChange: (candidates: Candidate[]) => void;
}

export default function CandidateInput({ candidates, criteria, onCandidatesChange }: CandidateInputProps) {
  const addCandidate = () => {
    const newCandidate: Candidate = {
      id: Date.now().toString(),
      name: '',
      values: {}
    };
    onCandidatesChange([...candidates, newCandidate]);
  };

  const updateCandidateName = (id: string, name: string) => {
    const updated = candidates.map(candidate =>
      candidate.id === id ? { ...candidate, name } : candidate
    );
    onCandidatesChange(updated);
  };

  const updateCandidateValue = (candidateId: string, criterionId: string, value: number) => {
    const updated = candidates.map(candidate =>
      candidate.id === candidateId 
        ? { ...candidate, values: { ...candidate.values, [criterionId]: value } }
        : candidate
    );
    onCandidatesChange(updated);
  };

  const removeCandidate = (id: string) => {
    onCandidatesChange(candidates.filter(candidate => candidate.id !== id));
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-800">
          <i className="ri-group-line w-6 h-6 flex items-center justify-center inline-block mr-2"></i>
          Data Kandidat
        </h2>
        <button
          onClick={addCandidate}
          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 whitespace-nowrap cursor-pointer flex items-center gap-2"
          disabled={criteria.length === 0}
        >
          <i className="ri-user-add-line w-4 h-4 flex items-center justify-center"></i>
          Tambah Kandidat
        </button>
      </div>

      {criteria.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <i className="ri-information-line w-12 h-12 flex items-center justify-center mx-auto mb-2 text-gray-400"></i>
          <p>Silakan tambahkan kriteria terlebih dahulu sebelum menambah kandidat.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {candidates.map((candidate, index) => (
            <div key={candidate.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center gap-4 mb-4">
                <div className="flex-1">
                  <input
                    type="text"
                    placeholder={`Nama Kandidat ${index + 1} (misal: Ahmad Susi)`}
                    value={candidate.name}
                    onChange={(e) => updateCandidateName(candidate.id, e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 text-sm font-medium"
                  />
                </div>
                <button
                  onClick={() => removeCandidate(candidate.id)}
                  className="text-red-600 hover:text-red-800 cursor-pointer w-8 h-8 flex items-center justify-center"
                >
                  <i className="ri-delete-bin-line w-4 h-4 flex items-center justify-center"></i>
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {criteria.map((criterion) => (
                  <div key={criterion.id} className="flex flex-col">
                    <label className="text-sm font-medium text-gray-700 mb-1">
                      {criterion.name || `Kriteria ${criteria.indexOf(criterion) + 1}`}
                      <span className={`ml-1 px-2 py-0.5 text-xs rounded-full ${
                        criterion.type === 'benefit' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {criterion.type}
                      </span>
                    </label>
                    <input
                      type="number"
                      placeholder="Nilai"
                      value={candidate.values[criterion.id] || ''}
                      onChange={(e) => updateCandidateValue(candidate.id, criterion.id, parseFloat(e.target.value) || 0)}
                      className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
                      step="0.01"
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
          
          {candidates.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <i className="ri-user-add-line w-12 h-12 flex items-center justify-center mx-auto mb-2 text-gray-400"></i>
              <p>Belum ada kandidat yang ditambahkan. Klik "Tambah Kandidat" untuk memulai.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
