
const LoadingSpinner = () => {
    return (
      <div className="flex justify-center items-center h-full w-full flex-col space-y-1 mt-5 mb-5 ">
        <div 
          className="animate-spin rounded-full border-4 border-t-transparent border-blue-500"
          style={{ height: `30px`, width: `30px` }}
        ></div>
        <label className="">Cargando...</label>
      </div>
    );
  };
  
export default LoadingSpinner;