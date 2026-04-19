import React, { useState } from "react";

const App = () => {
  const [title, settitle] = useState("");
  const [details, setdetails] = useState("");
  const [arr, setarr] = useState([]);

  const submitHandler = (e) => {
    e.preventDefault();
    settitle("");
    setdetails("");

    const arrCopy = [...arr];
    arrCopy.push({ title, details });

    setarr(arrCopy);
  };
  const deleteNote =(idx)=>{
    const arrCopy = [...arr];
    arrCopy.splice(idx,1);
    setarr(arrCopy);
  }

  return (
    <form
      onSubmit={(e) => {
        submitHandler(e);
      }}
      className="bg-black h-screen w-full flex "
    >
      <div className="h-full w-1/2 bg-900 flex flex-col gap-5 p-10 ">
        <h1 className="text-white text-center font-bold text-4xl">Add Note</h1>
        <input
          type="text"
          className="border border-white text-white p-2 outline-none rounded  "
          placeholder="Enter Your Note here"
          value={title}
          onChange={(e) => {
            settitle(e.target.value);
          }}
        />
        <textarea
          className="border border-white text-white p-2 rounded"
          placeholder="Enter More Details"
          value={details}
          onChange={(e) => {
            setdetails(e.target.value);
          }}
        ></textarea>
        <button className="w-full bg-white outline-none rounded p-2 cursor-pointer active:scale-95 ">
          Add Note
        </button>
      </div>

      <div className="h-full w-1/2 bg-white p-10 text-white ">
        <h1 className="text-black text-4xl font-bold text-center mb-10">
          Recent Notes
        </h1>

        <div className="flex gap-5  flex-wrap  justify-start   ">
          {arr.map(function (el, idx) {
            return (
              <div
                key={idx}
                className=" h-50 w-40 rounded-2xl p-5 bg-black flex flex-col justify-between items-start "
              >
                <h3 className="font-bold text-xl ">{el.title}</h3>
                <p className=" font-semibold text-sm  text-gray-400">
                  {el.details}
                </p>
                <div className="flex justify-center items-center gap-2 w-full">
                  <button type="button" onClick={()=>{
                    deleteNote(idx)
                  }} className="bg-white text-black p-1 w-full rounded">
                    Delete
                  </button>
             
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </form>
  );
};

export default App;
