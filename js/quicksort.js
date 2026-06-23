function partition(arr, low, high) {
  const pivot = arr[high];
  let smallerIndex = low - 1;

  for (let currentIndex = low; currentIndex < high; currentIndex++) {
    if (arr[currentIndex] <= pivot) {
      smallerIndex++;

      const temp = arr[smallerIndex];
      arr[smallerIndex] = arr[currentIndex];
      arr[currentIndex] = temp;
    }
  }

  const pivotIndex = smallerIndex + 1;
  const temp = arr[pivotIndex];

  arr[pivotIndex] = arr[high];
  arr[high] = temp;

  return pivotIndex;
}

function quickSort(arr, low, high) {
  if (!Array.isArray(arr) || arr.length <= 1) {
    return arr;
  }

  if (low === undefined) {
    low = 0;
  }

  if (high === undefined) {
    high = arr.length - 1;
  }

  if (low < high) {
    const pivotIndex = partition(arr, low, high);

    quickSort(arr, low, pivotIndex - 1);
    quickSort(arr, pivotIndex + 1, high);
  }

  return arr;
}