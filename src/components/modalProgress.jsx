const ModalProgress = ({ title, isOpen, progress, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="absolute bottom-1 left-0 right-0 mx-auto max-w-[95%]">
      <div className="relative flex-1 h-8 bg-gray-300 rounded-full overflow-hidden">
        <div className="h-full bg-purple-700 rounded-full transition-all duration-300"></div>
        <span className="absolute w-full text-center left-0 top-1/2 transform -translate-y-1/2 text-white text-sm font-semibold">
          {title}
        </span>
      </div>
    </div>

  );
};

export default ModalProgress;

