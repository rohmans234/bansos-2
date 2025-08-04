
'use client';

import { useEffect } from 'react';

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

interface TopsisResult {
  candidateId: string;
  candidateName: string;
  score: number;
  rank: number;
  positiveDistance: number;
  negativeDistance: number;
}

interface TopsisCalculatorProps {
  candidates: Candidate[];
  criteria: Criterion[];
  jumlahBantuan: number;
  onResultsUpdate?: (results: TopsisResult[]) => void;
}

export default function TopsisCalculator({ candidates, criteria, jumlahBantuan, onResultsUpdate }: TopsisCalculatorProps) {
  const calculateTopsis = (): TopsisResult[] => {
    if (candidates.length === 0 || criteria.length === 0) return [];

    // Step 1: Create decision matrix
    const matrix: number[][] = candidates.map(candidate =>
      criteria.map(criterion => candidate.values[criterion.id] || 0)
    );

    // Step 2: Normalize the decision matrix
    const normalizedMatrix: number[][] = [];
    for (let j = 0; j < criteria.length; j++) {
      const sumSquares = matrix.reduce((sum, row) => sum + Math.pow(row[j], 2), 0);
      const sqrtSum = Math.sqrt(sumSquares);

      for (let i = 0; i < candidates.length; i++) {
        if (!normalizedMatrix[i]) normalizedMatrix[i] = [];
        normalizedMatrix[i][j] = sqrtSum === 0 ? 0 : matrix[i][j] / sqrtSum;
      }
    }

    // Step 3: Calculate weighted normalized matrix
    const weightedMatrix: number[][] = normalizedMatrix.map(row =>
      row.map((value, j) => value * criteria[j].weight)
    );

    // Step 4: Determine ideal best and worst solutions
    const idealBest: number[] = [];
    const idealWorst: number[] = [];

    for (let j = 0; j < criteria.length; j++) {
      const columnValues = weightedMatrix.map(row => row[j]);
      if (criteria[j].type === 'benefit') {
        idealBest[j] = Math.max(...columnValues);
        idealWorst[j] = Math.min(...columnValues);
      } else {
        idealBest[j] = Math.min(...columnValues);
        idealWorst[j] = Math.max(...columnValues);
      }
    }

    // Step 5: Calculate distances to ideal solutions
    const results: TopsisResult[] = candidates.map((candidate, i) => {
      const positiveDistance = Math.sqrt(
        weightedMatrix[i].reduce((sum, value, j) =>
          sum + Math.pow(value - idealBest[j], 2), 0)
      );

      const negativeDistance = Math.sqrt(
        weightedMatrix[i].reduce((sum, value, j) =>
          sum + Math.pow(value - idealWorst[j], 2), 0)
      );

      const score = negativeDistance / (positiveDistance + negativeDistance) || 0;

      return {
        candidateId: candidate.id,
        candidateName: candidate.name,
        score,
        rank: 0,
        positiveDistance,
        negativeDistance
      };
    });

    // Step 6: Rank candidates
    results.sort((a, b) => b.score - a.score);
    results.forEach((result, index) => {
      result.rank = index + 1;
    });

    return results;
  };

  const results = calculateTopsis();
  const canCalculate = candidates.length > 0 && criteria.length > 0 &&
    candidates.every(candidate => criteria.every(criterion =>
      candidate.values[criterion.id] !== undefined && candidate.values[criterion.id] !== null
    ));

  // Update hasil ke parent component
  useEffect(() => {
    if (canCalculate && onResultsUpdate) {
      onResultsUpdate(results);
    }
  }, [candidates, criteria, jumlahBantuan, canCalculate]);

  const winner = results.length > 0 ? results[0] : null;
  const layakMenerima = results.filter(result => result.rank <= jumlahBantuan);

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-xl font-bold text-gray-800 mb-4">
        <i className="ri-trophy-line w-6 h-6 flex items-center justify-center inline-block mr-2"></i>
        Hasil TOPSIS - Peringkat Penerima Bantuan Sosial
      </h2>

      {!canCalculate ? (
        <div className="text-center py-8 text-gray-500">
          <i className="ri-calculator-line w-12 h-12 flex items-center justify-center mx-auto mb-2 text-gray-400"></i>
          <p>Silakan tambahkan kriteria dan kandidat dengan data lengkap untuk melihat hasil.</p>
        </div>
      ) : (
          <div className="space-y-6">
            {/* Bantuan Available Summary */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-l-4 border-blue-400 p-6 rounded-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <i className="ri-gift-line w-8 h-8 flex items-center justify-center text-blue-600 mr-3"></i>
                  <div>
                    <h3 className="text-lg font-bold text-gray-800">
                      Bantuan Tersedia: {jumlahBantuan} paket
                    </h3>
                    <p className="text-gray-600">
                      {layakMenerima.length} kandidat dinyatakan layak menerima bantuan sosial
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-blue-600">{layakMenerima.length}/{jumlahBantuan}</div>
                  <div className="text-sm text-gray-500">Penerima</div>
                </div>
              </div>
            </div>

            {/* Winner Announcement */}
            {winner && (
              <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border-l-4 border-yellow-400 p-6 rounded-lg">
                <div className="flex items-center">
                  <i className="ri-medal-line w-8 h-8 flex items-center justify-center text-yellow-600 mr-3"></i>
                  <div>
                    <h3 className="text-lg font-bold text-gray-800">
                      Prioritas Utama: {winner.candidateName}
                    </h3>
                    <p className="text-gray-600">
                      Berdasarkan analisis TOPSIS, kandidat ini memiliki skor kelayakan tertinggi sebesar {(winner.score * 100).toFixed(2)}%
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Results Table */}
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-gray-300">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="border border-gray-300 px-4 py-3 text-left font-semibold">Peringkat</th>
                    <th className="border border-gray-300 px-4 py-3 text-left font-semibold">Nama Kandidat</th>
                    <th className="border border-gray-300 px-4 py-3 text-center font-semibold">Skor TOPSIS</th>
                    <th className="border border-gray-300 px-4 py-3 text-center font-semibold">Kelayakan %</th>
                    <th className="border border-gray-300 px-4 py-3 text-center font-semibold">Status Bantuan</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((result, index) => {
                    const isLayak = result.rank <= jumlahBantuan;
                    return (
                      <tr key={result.candidateId} className={
                        isLayak ? 'bg-green-50 border-l-4 border-green-400' : 'hover:bg-gray-50'
                      }>
                        <td className="border border-gray-300 px-4 py-3">
                          <div className="flex items-center">
                            {result.rank === 1 && <i className="ri-medal-line w-5 h-5 flex items-center justify-center text-yellow-500 mr-2"></i>}
                            {result.rank === 2 && <i className="ri-award-line w-5 h-5 flex items-center justify-center text-gray-400 mr-2"></i>}
                            {result.rank === 3 && <i className="ri-trophy-line w-5 h-5 flex items-center justify-center text-orange-400 mr-2"></i>}
                            #{result.rank}
                          </div>
                        </td>
                        <td className="border border-gray-300 px-4 py-3 font-medium">
                          {result.candidateName || `Kandidat ${result.candidateId}`}
                        </td>
                        <td className="border border-gray-300 px-4 py-3 text-center">
                          {result.score.toFixed(4)}
                        </td>
                        <td className="border border-gray-300 px-4 py-3 text-center">
                          <div className="flex items-center justify-center">
                            <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                              <div
                                className="bg-blue-600 h-2 rounded-full"
                                style={{ width: `${(result.score * 100)}%` }}
                              ></div>
                            </div>
                            {(result.score * 100).toFixed(1)}%
                          </div>
                        </td>
                        <td className="border border-gray-300 px-4 py-3 text-center">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            isLayak
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {isLayak ? 'LAYAK MENERIMA' : 'TIDAK LAYAK'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Detailed Analysis */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-semibold text-blue-800 mb-2">Total Kandidat</h4>
                <div className="text-2xl font-bold text-blue-600">{candidates.length}</div>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <h4 className="font-semibold text-green-800 mb-2">Kriteria Digunakan</h4>
                <div className="text-2xl font-bold text-green-600">{criteria.length}</div>
              </div>
              <div className="bg-yellow-50 p-4 rounded-lg">
                <h4 className="font-semibold text-yellow-800 mb-2">Bantuan Tersedia</h4>
                <div className="text-2xl font-bold text-yellow-600">{jumlahBantuan}</div>
              </div>
              <div className="bg-purple-50 p-4 rounded-lg">
                <h4 className="font-semibold text-purple-800 mb-2">Layak Menerima</h4>
                <div className="text-2xl font-bold text-purple-600">{layakMenerima.length}</div>
              </div>
            </div>

            {/* List Penerima Bantuan */}
            {layakMenerima.length > 0 && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h4 className="font-semibold text-green-800 mb-3 flex items-center">
                  <i className="ri-checkbox-circle-line w-5 h-5 flex items-center justify-center mr-2"></i>
                  Daftar Penerima Bantuan Sosial
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                  {layakMenerima.map((result, index) => (
                    <div key={result.candidateId} className="flex items-center text-green-700 text-sm">
                      <i className="ri-user-check-line w-4 h-4 flex items-center justify-center mr-2"></i>
                      <span className="font-medium">#{result.rank}</span>
                      <span className="ml-2">{result.candidateName}</span>
                      <span className="ml-auto text-xs">({(result.score * 100).toFixed(1)}%)</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recommendation */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-semibold text-blue-800 mb-2">
                <i className="ri-lightbulb-line w-5 h-5 flex items-center justify-center inline-block mr-2"></i>
                Rekomendasi untuk Desa Siman
              </h4>
              <p className="text-blue-700 text-sm">
                Metode TOPSIS (Technique for Order Preference by Similarity to Ideal Solution) telah diterapkan untuk mengevaluasi semua kandidat secara objektif.
                Dari {candidates.length} kandidat yang dinilai, sebanyak {layakMenerima.length} kandidat teratas direkomendasikan untuk menerima bantuan sosial
                sesuai dengan ketersediaan {jumlahBantuan} paket bantuan.
              </p>
            </div>
          </div>
      )
    }
  </div >
);
}
