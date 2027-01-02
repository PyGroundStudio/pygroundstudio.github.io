importScripts('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js');
(async () => {
    try {
        const py = await loadPyodide();
        await py.loadPackage(['pandas', 'scikit-learn']);
        // Charge first imports to interpreter startup, before the learner's timer starts.
        await py.runPythonAsync(`
def _prepare_science():
    import pandas
    import sklearn.datasets, sklearn.model_selection, sklearn.metrics
    import sklearn.neighbors, sklearn.linear_model, sklearn.cluster, sklearn.tree
_prepare_science()
del _prepare_science
`);
        control.onmessage = async ({data}) => {
            control.onmessage=null;
            const id=data.id;
            let output = '';
            py.setStdout({batched: text => { output = (output + text + '\n').slice(0, 1000000); }});
            try {
                const scope = py.toPy({});
                try { await py.runPythonAsync(data.code, {globals:scope}); }
                finally { scope.destroy(); }
                reply({id,results:[{output}]});
            } catch(error) { reply({id,error:String(error)}); }
        };
        reply({ready:true});
    } catch(error) { reply({id,error:String(error)}); }
})();
