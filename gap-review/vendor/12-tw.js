var _f=self.fetch.bind(self);
self.fetch=function(u,o){var s=String(u&&u.url?u.url:u);s=s.replace(/\/(ara|eng)\.traineddata\.gz/,function(m,l){return "/"+(l==="ara"?"4-":"5-")+l+".traineddata.gz"});return _f(s,o)};
importScripts("7-tesseract-worker.min.js");
