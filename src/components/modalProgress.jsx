import { useSidebar } from '../hooks/sidebarContext';

const ModalProgress = ({ title, isOpen}) => {
  const { isSidebarOpen } = useSidebar();
  
  if (!isOpen) return null;

  return (
    <div 
      className="absolute bottom-2 right-2 mx-auto max-w-[95%]"
      style={{
        left: isSidebarOpen ? '250px' : '80px', // Ajustar según el estado del sidebar
        right: '10px'
      }}
    >
      <div className="relative flex-1 h-8 bg-gray-300 rounded-full overflow-hidden">
        <div className="h-full bg-purple-700 rounded-full transition-all duration-300"></div>
        <div className="absolute w-full text-center left-0 top-1/2 transform -translate-y-1/2 flex items-center justify-center gap-2">
          {/* Spinner giratorio */}
          <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
          <span className="text-white text-sm font-semibold">
            {title}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ModalProgress;

