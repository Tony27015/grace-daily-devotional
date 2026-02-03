
import React from 'react';

const Profile: React.FC = () => {
  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col items-center mb-10">
        <div className="h-24 w-24 rounded-full bg-sage-green flex items-center justify-center shadow-md mb-4 ring-4 ring-sage-light">
          <span className="text-white text-2xl tracking-widest font-medium">USF</span>
        </div>
        <h3 className="text-2xl font-extralight text-slate-800">Grace Thompson</h3>
        <p className="text-xs text-slate-400 uppercase tracking-widest mt-1">Membro desde 2023</p>
      </div>

      <div className="space-y-4">
        <button className="w-full flex justify-between items-center p-4 rounded-xl hover:bg-slate-50 transition-colors">
          <span className="text-slate-700 font-medium">Configurações da Conta</span>
          <svg className="w-5 h-5 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
        </button>
        <button className="w-full flex justify-between items-center p-4 rounded-xl hover:bg-slate-50 transition-colors">
          <span className="text-slate-700 font-medium">Notificações Diárias</span>
          <div className="w-10 h-5 bg-sage-green rounded-full relative">
            <div className="absolute right-0.5 top-0.5 w-4 h-4 bg-white rounded-full shadow-sm"></div>
          </div>
        </button>
        <button className="w-full flex justify-between items-center p-4 rounded-xl hover:bg-slate-50 transition-colors">
          <span className="text-slate-700 font-medium">Idiomas</span>
          <span className="text-xs text-slate-400">Português (BR)</span>
        </button>
        <div className="pt-8">
           <button className="w-full py-4 text-center text-red-400 text-sm font-semibold uppercase tracking-widest">
            Sair da Conta
           </button>
        </div>
      </div>
    </div>
  );
};

export default Profile;
