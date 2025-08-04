
'use client';

import * as XLSX from 'xlsx';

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

interface ExportExcelProps {
  candidates: Candidate[];
  criteria: Criterion[];
  results: TopsisResult[];
  jumlahBantuan: number;
}

export default function ExportExcel({ candidates, criteria, results, jumlahBantuan }: ExportExcelProps) {
  const exportToExcel = () => {
    // Data kandidat dengan hasil TOPSIS
    const exportData = results.map(result => {
      const candidate = candidates.find(c => c.id === result.candidateId);
      const row: any = {
        'Peringkat': result.rank,
        'Nama Kandidat': result.candidateName || 'Tidak Diketahui',
        'Skor TOPSIS': parseFloat(result.score.toFixed(4)),
        'Kelayakan (%)': parseFloat((result.score * 100).toFixed(2)),
        'Status Bantuan': result.rank <= jumlahBantuan ? 'LAYAK MENERIMA' : 'TIDAK LAYAK'
      };

      // Tambahkan nilai untuk setiap kriteria
      criteria.forEach(criterion => {
        const value = candidate?.values[criterion.id] || 0;
        row[criterion.name || `Kriteria ${criteria.indexOf(criterion) + 1}`] = value;
      });

      row['Jarak ke Solusi Ideal Positif'] = parseFloat(result.positiveDistance.toFixed(4));
      row['Jarak ke Solusi Ideal Negatif'] = parseFloat(result.negativeDistance.toFixed(4));

      return row;
    });

    // Data kriteria
    const criteriaData = criteria.map((criterion, index) => ({
      'No': index + 1,
      'Nama Kriteria': criterion.name || `Kriteria ${index + 1}`,
      'Bobot': criterion.weight,
      'Jenis': criterion.type === 'benefit' ? 'Benefit (Semakin Tinggi Semakin Baik)' : 'Cost (Semakin Rendah Semakin Baik)'
    }));

    // Data ringkasan
    const summaryData = [
      { 'Parameter': 'Total Kandidat', 'Nilai': candidates.length },
      { 'Parameter': 'Total Kriteria', 'Nilai': criteria.length },
      { 'Parameter': 'Jumlah Bantuan Tersedia', 'Nilai': jumlahBantuan },
      { 'Parameter': 'Kandidat Layak Menerima', 'Nilai': results.filter(r => r.rank <= jumlahBantuan).length },
      { 'Parameter': 'Metode Analisis', 'Nilai': 'TOPSIS' },
      { 'Parameter': 'Tanggal Export', 'Nilai': new Date().toLocaleDateString('id-ID') },
      { 'Parameter': 'Waktu Export', 'Nilai': new Date().toLocaleTimeString('id-ID') }
    ];

    // Buat workbook
    const wb = XLSX.utils.book_new();

    // Sheet 1: Hasil TOPSIS
    const wsResults = XLSX.utils.json_to_sheet(exportData);
    XLSX.utils.book_append_sheet(wb, wsResults, 'Hasil TOPSIS');

    // Sheet 2: Data Kriteria
    const wsCriteria = XLSX.utils.json_to_sheet(criteriaData);
    XLSX.utils.book_append_sheet(wb, wsCriteria, 'Kriteria');

    // Sheet 3: Ringkasan
    const wsSummary = XLSX.utils.json_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(wb, wsSummary, 'Ringkasan');

    // Styling untuk header (memberikan lebar kolom yang sesuai)
    const range = XLSX.utils.decode_range(wsResults['!ref'] || 'A1');
    const wscols = [];
    for (let i = 0; i <= range.e.c; i++) {
      wscols.push({ wch: 15 });
    }
    wsResults['!cols'] = wscols;
    wsCriteria['!cols'] = [{ wch: 5 }, { wch: 30 }, { wch: 10 }, { wch: 40 }];
    wsSummary['!cols'] = [{ wch: 25 }, { wch: 20 }];

    // Generate filename dengan timestamp
    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
    const filename = `Hasil_TOPSIS_Bansos_Desa_Siman_${timestamp}.xlsx`;

    // Download file
    XLSX.writeFile(wb, filename);
  };

  const canExport = results.length > 0 && candidates.length > 0;

  return (
    <div className="mb-4">
      <button
        onClick={exportToExcel}
        disabled={!canExport}
        className={`px-6 py-3 rounded-lg font-semibold whitespace-nowrap cursor-pointer flex items-center gap-3 ${
          canExport 
            ? 'bg-green-600 text-white hover:bg-green-700 shadow-lg transform hover:scale-105' 
            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
        } transition-all duration-200`}
      >
        <i className="ri-file-excel-2-line w-5 h-5 flex items-center justify-center"></i>
        Export ke Excel
      </button>
      {!canExport && (
        <p className="text-sm text-gray-500 mt-2">
          Lakukan perhitungan TOPSIS terlebih dahulu untuk mengexport data
        </p>
      )}
    </div>
  );
}
