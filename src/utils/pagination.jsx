import { Button } from "@material-tailwind/react";


export function Pagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages === 0) return null; 

  return (
    <div className="flex justify-end gap-2 mt-4 mr-10">
      <Button
        variant="outlined"
        size="sm"
        disabled={currentPage === 1}
        onClick={() => onPageChange(currentPage - 1)}
      >
        Trước
      </Button>
      {Array.from({ length: totalPages }, (_, i) => (
        <Button
          key={i}
          variant={currentPage === i + 1 ? "filled" : "outlined"}
          size="sm"
          onClick={() => onPageChange(i + 1)}
        >
          {i + 1}
        </Button>
      ))}
      <Button
        variant="outlined"
        size="sm"
        disabled={currentPage === totalPages}
        onClick={() => onPageChange(currentPage + 1)}
      >
        Sau
      </Button>
    </div>
  );
}
