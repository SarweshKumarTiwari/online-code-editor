function agreegator(...args) {
  let str = { value: "test-string" };
  let initial = 0;
  let moveNext = true;
  const next = () => {
    moveNext = true;
  };
  while (moveNext && initial < args.length) {
    console.log(initial);
    moveNext = false;
    args[initial](str, next);
    initial++;
  }
}

function middle1(str, next) {
  str.value += "-middle1";
  next();
}
function middle2(str, next) {
  console.log(str);
  str.value += "-middle2";
  
}
function middle3(str, next) {
  console.log(str);
}

agreegator(middle1, middle2, middle3);
