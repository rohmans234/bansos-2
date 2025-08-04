
'use client';

interface BantuanSettingsProps {
  jumlahBantuan: number;
  onJumlahBantuanChange: (jumlah: number) => void;
}

export default function BantuanSettings({ jumlahBantuan, onJumlahBantuanChange }: BantuanSettingsProps) {
  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <div className="flex items-center mb-4">
        <h2 className="text-xl font-bold text-gray-800">
          <i className="ri-gift-line w-6 h-6 flex items-center justify-center inline-block mr-2"></i>
          Pengaturan Bantuan Sosial
        </h2>
      </div>
      
      <div className="flex items-center gap-4">
        <label className="text-sm font-medium text-gray-700 whitespace-nowrap">
          Jumlah Bantuan Tersedia:
        </label>
        <div className="flex items-center gap-2">
          <input
            type="number"
            value={jumlahBantuan}
            onChange={(e) => onJumlahBantuanChange(Math.max(1, parseInt(e.target.value) || 1))}
            className="w-20 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm text-center"
            min="1"
          />
          <span className="text-sm text-gray-600">paket bantuan</span>
        </div>
      </div>
      
      <div className="mt-3 text-xs text-gray-500 bg-blue-50 p-3 rounded-md">
        <i className="ri-information-line w-4 h-4 flex items-center justify-center inline-block mr-1"></i>
        Jumlah ini akan menentukan berapa kandidat teratas yang akan dinyatakan "Layak Menerima" bantuan sosial.
      </div>
    </div>
  );
}
